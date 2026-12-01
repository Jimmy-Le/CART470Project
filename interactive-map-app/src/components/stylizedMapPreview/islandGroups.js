// Work in the same counter-scaled SVG units as the island names.
export function groupSmallIslands(records, zoom) {
  const nearby = records.filter(({ anchor, bounds: b }) => anchor &&
    Math.max(b.right - b.left, b.bottom - b.top) * zoom <= 42);
  const remaining = new Set(nearby);
  const groups = [];
  for (const seed of remaining) {
    const members = [seed];
    remaining.delete(seed);
    for (const island of members) {
      for (const other of remaining) {
        if (Math.hypot(island.anchor[0] - other.anchor[0], island.anchor[1] - other.anchor[1]) * zoom > 72) continue;
        members.push(other);
        remaining.delete(other);
      }
    }
    if (members.length < 3) continue;
    const x = Math.min(...members.map(i => i.bounds.left));
    const y = Math.min(...members.map(i => i.bounds.top));
    const width = Math.max(...members.map(i => i.bounds.right)) - x;
    const height = Math.max(...members.map(i => i.bounds.bottom)) - y;
    groups.push({ members, x: x + width + 26 / zoom, y: y + height * .55, bounds: { x, y, width, height } });
  }
  return groups;
}

// Offset close names into two columns and keep every member in the layout.
export function regionLabels(records, zoom, measure) {
  const sorted = [...records].sort((a, b) => a.anchor[0] - b.anchor[0]);
  const middle = Math.ceil(sorted.length / 2);
  return [sorted.slice(0, middle), sorted.slice(middle)].flatMap((column, index) => {
    const side = index === 0 ? -1 : 1;
    let previous = -Infinity;
    return column.sort((a, b) => a.anchor[1] - b.anchor[1]).map(island => {
      const y = Math.max(previous + 24, island.anchor[1] * zoom);
      previous = y;
      const half = measure(island.name) / 2;
      const edge = side < 0 ? island.bounds.left : island.bounds.right;
      const dx = (edge - island.anchor[0]) * zoom + side * (half + 12);
      return { ...island, half, dx, dy: y - island.anchor[1] * zoom };
    });
  });
}
