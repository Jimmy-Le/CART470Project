"""
Adds decorative watercolor effects along the shorelines.

Creates soft coastal blooms, pigment accumulation,
and irregular color transitions between land and water.

Used by generateWatercolorTexture.py during offline
texture generation. It does not run in the browser.
"""

import numpy as np
import os
from PIL import Image, ImageFilter

EDGE_SETTINGS = {
    'seed': 4702, 'widthWorldUnits': 1.6,
    'milkyColor': '#D8E1DE', 'milkyOpacity': .26,
    'pigmentColor': '#577C85', 'pigmentOpacity': .10,
}

# These are decorative projected distances, never water depths. Background
# shorelines keep EDGE_SETTINGS; only the stable target-island mask gets these.
TARGET_SETTINGS = {
    'strength': os.environ.get('WATERCOLOR_STRENGTH', 'intermediate'),
    'paleColor': '#DFDCD0', 'washColor': '#B8C8C3',
    'diffusionColor': '#91AAA9', 'pigmentColor': '#577C85',
    'bloomWidth': 3.6, 'diffusionWidth': 11.0,
    'bloomOpacity': .644, 'diffusionOpacity': .56, 'pigmentOpacity': .16,
    'washOpacity': .55, 'paleChannelRestraint': .4, 'paleVariation': .2,
    'channelRadius': 9.0, 'channelRestraint': .75,
    'variationSeed': 4703, 'variationSpacing': [10.0, 2.5],
    'bloomFalloff': 2.2, 'diffusionFalloff': 1.7,
}
if TARGET_SETTINGS['strength'] in ('strong', 'very-strong'):
    TARGET_SETTINGS.update(bloomWidth=4.5, bloomOpacity=.92, washOpacity=.65,
                           paleChannelRestraint=0, paleVariation=0)
if TARGET_SETTINGS['strength'] == 'very-strong':
    TARGET_SETTINGS.update(bloomWidth=7.5, diffusionWidth=18.0,
                           bloomOpacity=.99, diffusionOpacity=.80, pigmentOpacity=.24)


def apply_target_edges(color, target_distance, water_distance, span):
    """Irregular target-only wash, constrained to water and local openness."""
    s = TARGET_SETTINGS
    height, width = target_distance.shape
    scale = max(width, height) / max(span)
    rng = np.random.default_rng(s['variationSeed'])

    def field(spacing):
        grid = np.maximum(3, np.ceil(span / spacing).astype(int) + 2)
        values = rng.uniform(0, 1, (grid[1], grid[0])).astype(np.float32)
        return np.clip(np.asarray(Image.fromarray(values).resize(
            (width, height), Image.Resampling.BICUBIC)), 0, 1)

    variation = .65*field(s['variationSpacing'][0]) + .35*field(s['variationSpacing'][1])
    openness = np.asarray(Image.fromarray(np.uint8(water_distance > 0)*255).filter(
        ImageFilter.GaussianBlur(s['channelRadius']*scale)), dtype=np.float32)/255
    # Thin channels receive both a narrower band and less pale pigment. This is
    # local water coverage, not an inferred depth or an altered geographic mask.
    channel = (1-s['channelRestraint']) + s['channelRestraint']*openness**2
    reach = (.55 + .9*variation)*channel
    d = target_distance / np.maximum(reach, .01)
    near = (water_distance > 0) & (d < s['diffusionWidth']*2.2)

    def blend(image, hex_color, amount):
        tint = np.array([int(hex_color[i:i+2], 16) for i in (1, 3, 5)])
        alpha = (amount*near)[..., None]
        return image*(1-alpha) + tint*alpha

    diffusion = np.exp(-(d/s['diffusionWidth'])**s['diffusionFalloff'])
    color = blend(color, s['diffusionColor'], diffusion*s['diffusionOpacity'])
    # Restrain only the pale portion further in channels; keep outer diffusion.
    pale_channel = 1-s['paleChannelRestraint']*(1-openness)
    pale_distance = d/pale_channel
    wash = np.exp(-(pale_distance/(s['bloomWidth']*1.8))**1.8)
    color = blend(color, s['washColor'], wash*s['washOpacity'])
    bloom = np.exp(-(pale_distance/s['bloomWidth'])**s['bloomFalloff'])
    pale_variation = 1+s['paleVariation']*(2*variation-1)
    color = blend(color, s['paleColor'], bloom*s['bloomOpacity']*(.55+.45*openness)*pale_channel*pale_variation)
    pigment = np.exp(-((d-s['diffusionWidth'])/(s['diffusionWidth']*.24))**2)
    return blend(color, s['pigmentColor'], pigment*s['pigmentOpacity']*variation**2*openness**2)


def apply_watercolor_edges(color, distance, span):
    settings = EDGE_SETTINGS
    height, width = distance.shape
    rng = np.random.default_rng(settings['seed'])
    # Slow variation breaks up the wash along real coasts, never across open water.
    grid = np.maximum(3, np.ceil(span / 14).astype(int) + 2)
    values = rng.uniform(0, 1, (grid[1], grid[0])).astype(np.float32)
    variation = np.clip(np.asarray(Image.fromarray(values).resize(
        (width, height), Image.Resampling.BICUBIC)), 0, 1)
    scale = max(width, height) / max(span)
    openness = np.asarray(Image.fromarray(np.uint8(distance > 0)*255).filter(
        ImageFilter.GaussianBlur(4*scale)), dtype=np.float32) / 255
    reach = settings['widthWorldUnits'] * (.85 + .30*variation)
    milk = np.exp(-((distance / reach)**1.4)) * (.45 + .55*variation)
    milk *= settings['milkyOpacity'] * (.55 + .45*openness)
    # A weak interrupted pigment rim sits just beyond the light bloom.
    pigment = np.exp(-((distance-1.8*reach) / (.45*reach))**2)
    pigment *= settings['pigmentOpacity'] * variation**2 * openness**2
    # Keep large-water interiors exactly as they were; this is an edge treatment.
    near = (distance > 0) & (distance < settings['widthWorldUnits']*4)
    milk *= near
    pigment *= near

    def rgb(hex_color):
        return np.array([int(hex_color[i:i+2], 16) for i in (1, 3, 5)])

    washed = color*(1-milk[..., None]) + rgb(settings['milkyColor'])*milk[..., None]
    return washed*(1-pigment[..., None]) + rgb(settings['pigmentColor'])*pigment[..., None]
