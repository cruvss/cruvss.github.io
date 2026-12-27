import { createStreetView } from './drive.js';

// World coordinates are metres on the illustrated route, not geographic locations.
export function createJourneyMap(map, count) {
  const roads = map.querySelector('.gps-roads');
  const layers = roads.querySelectorAll(':scope > path');
  const pin = map.querySelector('.destination');
  const north = map.querySelector('.north');
  const distance = map.querySelector('.gps-distance');
  const leg = 600;
  const bends = [0, -86, 38, -48, 72, -35];
  const road = [];
  const milestones = [];
  const width = roads.viewBox.baseVal.width;

  // Both the road edges and the navigator use the same fixed street coordinates.
  function addPoint(x, z) {
    const prev = road.at(-1);
    const metres = prev ? prev.metres + Math.hypot(x - prev.x, z - prev.z) : 0;
    road.push({x, z, metres});
    return metres;
  }
  milestones.push(addPoint(0, 0));
  for (let i = 0; i < count - 1; i++) {
    const end = bends[i + 1];
    const corner = bends[i] + (i % 2 ? -55 : 55);
    addPoint(bends[i], i * leg + 165);
    addPoint(corner, i * leg + 285);
    addPoint(corner, i * leg + 365);
    addPoint(end, i * leg + 540);
    milestones.push(addPoint(end, (i + 1) * leg));
  }

  function position(metres) {
    const i = road.findIndex(p => p.metres > metres);
    if (i === -1) return road.at(-1);
    if (!i) return road[0];
    const a = road[i - 1], b = road[i];
    const t = (metres - a.metres) / (b.metres - a.metres);
    return {x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t};
  }

  const street = createStreetView(map, position, milestones.at(-1));

  function streetX(z) {
    const i = road.findIndex(p => p.z > z);
    if (i === -1) return road.at(-1).x;
    if (!i) return road[0].x;
    const a = road[i - 1], b = road[i];
    return a.x + (b.x - a.x) * (z - a.z) / (b.z - a.z);
  }

  // Generate blocks once. Turning the camera must never move a building.
  const blocks = [];
  for (let row = -8; row <= (count - 1) * 4 + 8; row++) {
    const front = row * 150 + 12;
    const back = front + 126;
    for (const side of [-1, 1]) {
      const seed = Math.abs(row * 7 + side * 3);
      let offset = 34;
      for (let col = 0; col < 11; col++) {
        const size = col === 0 ? 54 : 92 + ((seed + col) % 3) * 28;
        const a = offset * side, b = (offset + size) * side;
        const depths = [front, ...road.filter(p => p.z > front && p.z < back).map(p => p.z), back];
        const corners = depths.map(z => ({x: streetX(z) + a, z}))
          .concat(depths.reverse().map(z => ({x: streetX(z) + b, z})));
        const height = col && (seed + col) % 4 ? 14 + ((seed * col) % 4) * 7 : 0;
        blocks.push({corners, height, ground: (col + seed) % 5 ? 0 : 1});
        offset += size + 23;
      }
    }
  }

  function polygon(points) {
    return 'M' + points.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' ') + 'Z';
  }

  function draw(metres, target, turn) {
    const origin = position(metres);
    const goal = milestones[target];
    const remaining = Math.abs(goal - metres) * .23;
    const before = position(metres - 44);
    const after = position(metres + 44);
    const heading = Math.atan2(after.x - before.x, after.z - before.z) + turn * Math.PI;
    const sin = Math.sin(heading), cos = Math.cos(heading);
    // Zoom out for jumps across more than one stop.
    const zoom = Math.min(1, 625 / Math.max(1, Math.abs(goal - metres)));
    function project(point) {
      const dx = (point.x - origin.x) * zoom, dz = (point.z - origin.z) * zoom;
      const depth = dx * sin + dz * cos;
      const scale = 340 / Math.max(80, 340 + depth);
      return {x: width / 2 + (dx * cos - dz * sin) * scale, y: 243 - depth * scale, scale, depth};
    }

    // Batch each material into one SVG path so the GPS survives canvas resets.
    const paths = Array(layers.length).fill('');
    const visible = [];
    for (const block of blocks) {
      const points = block.corners.map(project);
      if (points.every(p => p.depth < -85) || points.every(p => p.depth > 870)
          || points.every(p => p.x < 0) || points.every(p => p.x > width)) continue;
      paths[block.ground] += polygon(points);
      if (block.height) visible.push({points, height: block.height, depth: points[0].depth});
    }
    visible.sort((a, b) => b.depth - a.depth);
    for (const {points, height} of visible) {
      const roof = points.map(p => ({x: p.x, y: p.y - height * zoom * p.scale}));
      points.forEach((p, i) => {
        const j = (i + 1) % points.length;
        paths[2 + i % 2] += polygon([p, points[j], roof[j], roof[i]]);
      });
      paths[4] += polygon(roof);
    }

    // Only the untravelled portion of the active leg is highlighted.
    const start = Math.min(metres, goal), end = Math.max(metres, goal);
    const path = [position(start), ...road.filter(p => p.metres > start && p.metres < end), position(end)];
    const boundary = side => path.map(p => project({x: p.x + side * 12, z: p.z}));
    paths[5] = polygon(boundary(-1).concat(boundary(1).reverse()));
    layers.forEach((layer, i) => layer.setAttribute('d', paths[i]));

    const marker = project(position(goal));
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    pin.style.left = clamp(marker.x / width * 100, 6, 94) + '%';
    pin.style.top = clamp(marker.y / 3, 9, 92) + '%';
    const edge = Math.max(Math.abs(sin), Math.abs(cos));
    north.style.left = (50 - 50 * cos / edge) + '%';
    north.style.top = (50 + 50 * sin / edge) + '%';
    distance.textContent = remaining < 0.0001 ? (target === 0 ? 'Start' : 'Arrived') : Math.ceil(remaining) + ' m';
    map.classList.toggle('arrived', remaining < 0.0001);
    street.draw(metres, turn, goal);
  }
  return {resize: street.resize, draw, milestones};
}
