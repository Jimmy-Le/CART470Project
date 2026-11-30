
"""Generates the watercolor texture for the map.

This is a decorative effect based on geography, not real water depth.
Requires Node.js, Python, Pillow and NumPy to regenerate the texture.

The map only uses the generated WebP image, so this script
does not need to run when the website is running.
"""
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, __version__ as pillow_version
from watercolorEdges import apply_watercolor_edges, apply_target_edges, EDGE_SETTINGS, TARGET_SETTINGS

HERE = Path(__file__).resolve().parent
LONG_EDGE = 4096
SOFTEN_PIXELS = .65
BASE = '#6F8F96'
# Distances are SVG world units, not metres or water depths.
SHORE_DISTANCES = [0, 1.5, 5, 15, 35]
TONES = ['#ADBDB6', '#9DB2B0', '#88A3A5', '#75949B', '#66868E']

# Call the existing projection rather than maintaining a second version in Python.
SOURCE = """
import fs from 'node:fs';
import { fitProjection, polygons } from './mapGeometry.js';
const read = name => JSON.parse(fs.readFileSync('./data/'+name,'utf8'));
const islands = read('hochelaga-target-islands-filtered.geojson');
const water = read('hochelaga-water-preview-v2.geojson');
const project = fitProjection(islands.features,1400,900);
console.log(JSON.stringify({
  water:water.features.flatMap(f=>polygons(f.geometry).map(p=>p.map(r=>r.map(project)))),
  land:islands.features.flatMap(f=>polygons(f.geometry).map(p=>p.map(r=>r.map(project)))),
  references:islands.features.map(f=>({id:f.properties.projectIslandId,
    lonLat:[f.properties.referenceLon,f.properties.referenceLat],
    world:project([f.properties.referenceLon,f.properties.referenceLat])}))
}));
"""


def rgb(value):
    return np.array([int(value[i:i+2], 16) for i in (1, 3, 5)], dtype=np.float32)


def shore_distance(water, pixel_width, pixel_height):
    """Two-pass eight-neighbour chamfer distance, in projected world units.

    This approximates coastline distance, never depth. Vectorized row sweeps
    keep the offline tool small and avoid an additional GIS/SciPy dependency.
    """
    distance = np.where(water, 1e6, 0).astype(np.float32)
    diagonal = np.hypot(pixel_width, pixel_height)
    ramp = np.arange(water.shape[1], dtype=np.float32) * pixel_width
    for y in range(distance.shape[0]):
        row = distance[y]
        if y:
            previous = distance[y-1]
            np.minimum(row, previous + pixel_height, out=row)
            np.minimum(row[1:], previous[:-1] + diagonal, out=row[1:])
            np.minimum(row[:-1], previous[1:] + diagonal, out=row[:-1])
        row[:] = np.minimum.accumulate(row-ramp) + ramp
    for y in range(distance.shape[0]-1, -1, -1):
        row = distance[y]
        if y < distance.shape[0]-1:
            previous = distance[y+1]
            np.minimum(row, previous + pixel_height, out=row)
            np.minimum(row[1:], previous[:-1] + diagonal, out=row[1:])
            np.minimum(row[:-1], previous[1:] + diagonal, out=row[:-1])
        row[::-1] = np.minimum.accumulate(row[::-1]-ramp) + ramp
    return np.maximum(distance, 0)


def generate():
    source = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', SOURCE], cwd=HERE, encoding='utf-8'))
    points = np.array([p for polygon in source['water'] for ring in polygon for p in ring])
    # Include every source water feature, with room for path-coordinate rounding.
    origin = np.floor(points.min(axis=0)) - 2
    end = np.ceil(points.max(axis=0)) + 2
    span = end - origin
    scale = LONG_EDGE / max(span)
    size = tuple(np.ceil(span * scale).astype(int))
    sx, sy = np.array(size) / span
    mask = Image.new('L', size)
    for polygon in source['water']:
        part = Image.new('L', size)
        draw = ImageDraw.Draw(part)
        for i, ring in enumerate(polygon):
            draw.polygon([((x-origin[0])*sx, (y-origin[1])*sy) for x, y in ring],
                         fill=255 if i == 0 else 0)
        # Union polygons so a hole in one cannot erase another water feature.
        mask = Image.fromarray(np.maximum(np.asarray(mask), np.asarray(part)))

    # Target land is also excluded explicitly, including imperfect source holes.
    target_mask = Image.new('L', size)
    for polygon in source['land']:
        part = Image.new('L', size)
        draw = ImageDraw.Draw(part)
        for i, ring in enumerate(polygon):
            draw.polygon([((x-origin[0])*sx, (y-origin[1])*sy) for x, y in ring],
                         fill=255 if i == 0 else 0)
        mask = Image.fromarray(np.where(np.asarray(part), 0, np.asarray(mask)).astype('uint8'))
        target_mask = Image.fromarray(np.maximum(np.asarray(target_mask), np.asarray(part)))

    distance = shore_distance(np.asarray(mask) > 0, 1/sx, 1/sy)
    palette = np.array([rgb(tone) for tone in TONES])
    # Smoothstep between broad shore-distance zones avoids hard contour stripes.
    zone = np.clip(np.searchsorted(SHORE_DISTANCES, distance, side='right')-1,
                   0, len(SHORE_DISTANCES)-2)
    stops = np.array(SHORE_DISTANCES)
    blend = np.clip((distance-stops[zone]) / (stops[zone+1]-stops[zone]), 0, 1)
    blend = (blend*blend*(3-2*blend))[..., None]
    color = palette[zone]*(1-blend) + palette[zone+1]*blend
    color = apply_watercolor_edges(color, distance, span)
    target_distance = shore_distance(np.asarray(target_mask) == 0, 1/sx, 1/sy)
    color = apply_target_edges(color, target_distance, distance, span)
    # Soften raster steps offline; runtime SVG paths still define the coastline.
    image = Image.fromarray(np.uint8(np.clip(color, 0, 255))).filter(ImageFilter.GaussianBlur(SOFTEN_PIXELS))
    output = HERE / 'textures'
    output.mkdir(exist_ok=True)
    # Lossless avoids block artifacts when the camera magnifies broad washes.
    image.save(output/'watercolor-wash.webp', lossless=True, method=6)
    hashes = {name: hashlib.sha256((HERE/'data'/name).read_bytes()).hexdigest()
              for name in ['hochelaga-target-islands-filtered.geojson',
                           'hochelaga-water-preview-v2.geojson']}
    metadata = {
        'kind': 'shore-distance pseudo-bathymetric decoration; NOT measured bathymetry',
        'measuredDepthCoverage': 'none; no measured depth data used',
        'source': 'Existing project water polygons; OpenStreetMap contributors',
        'sourceLicense': 'ODbL; retain existing OpenStreetMap attribution',
        'sourceHashes': hashes,
        'investigationDate': '2026-11-29',
        'sourceVersion': 'Local project GeoJSON identified by SHA-256 above',
        'inputResolution': 'Vector shoreline geometry; no depth raster or vertical datum',
        'bathymetryDecision': 'Approach C: NONNA service unavailable; local Quebec lake entries PDF-only',
        'researchSources': [
            'https://www.cartes-charts.gc.ca/data-gestion/nonna/index-eng.html',
            'https://open.canada.ca/data/en/dataset/d3881c4c-650d-4070-bf9b-1e00aabf0a1d',
            'https://www.donneesquebec.ca/recherche/dataset/bathymetries-lacs',
        ],
        'worldBounds': dict(x=float(origin[0]), y=float(origin[1]),
                            width=float(span[0]), height=float(span[1])),
        'projection': 'Existing fitProjection(islands.features, 1400, 900), padding 90',
        'geographicExtent': {'islands': [-74.0009248,45.3453023,-73.4039926,45.7576752],
                             'water': [-74.8644685,44.9852261,-73.0932358,46.4574984]},
        'pixelSize': list(map(int, size)),
        'shoreDistanceStopsWorldUnits': SHORE_DISTANCES,
        'distanceMethod': 'Two-pass eight-neighbour chamfer approximation; no random fields',
        'softenPixels': SOFTEN_PIXELS,
        'watercolorEdges': EDGE_SETTINGS,
        'targetWatercolorEdges': TARGET_SETTINGS,
        'palette': {'base': BASE, 'tones': TONES},
        'processing': ['Project original water using shared JavaScript projection',
                       'Rasterize polygon union with holes for local-width guidance',
                       'Exclude target island polygons from offline water mask',
                       'Approximate distance to land with deterministic chamfer sweeps',
                       'Smooth color zones by shore distance; narrow channels stay in light zones',
                       'Decorative milky shoreline bloom and broken pigment rim; weaken pigment in narrow channels',
                       'Separate target-island distance field; irregular ivory bloom and blue-gray diffusion',
                       'Local water-coverage restraint narrows and weakens target washes in channels',
                       'Lossless RGB WebP; runtime paths supply exact LOD boundaries'],
        'limitations': ['No measured bathymetry, depth units, vertical datum or validity raster',
                        'Original raster mask is guidance only, never a runtime coastline',
                        'At extreme zoom, smooth raster sampling cannot add geographic detail'],
        'referencePoints': source['references'],
        'tools': {'numpy': np.__version__, 'pillow': pillow_version},
    }
    (output/'water-wash-metadata.json').write_text(json.dumps(metadata, indent=2)+'\n', encoding='utf-8')
    print(f'Generated {size[0]} x {size[1]} WebP, {(output/"watercolor-wash.webp").stat().st_size:,} bytes')


if __name__ == '__main__':
    generate()
