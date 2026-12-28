export function createNavigation(solids, floorAt, bounds = {}, sharedGrid = null) {
  const STEP = 0.65;
  const {minX:MIN_X=-66,minZ:MIN_Z=-156,maxX:MAX_X=66,maxZ:MAX_Z=22}=bounds;
  const COLS = Math.ceil((MAX_X - MIN_X) / STEP);
  const ROWS = Math.ceil((MAX_Z - MIN_Z) / STEP);
  const SIZE = COLS * ROWS;

  const grid = sharedGrid??new Uint8Array(SIZE);
  const dist = new Int32Array(SIZE).fill(-1);
  const queue = new Int32Array(SIZE);
  const out = { x: 0, z: 0 };

  const getC = x => Math.floor((x - MIN_X) / STEP);
  const getR = z => Math.floor((z - MIN_Z) / STEP);
  const getX = c => MIN_X + (c + 0.5) * STEP;
  const getZ = r => MIN_Z + (r + 0.5) * STEP;
  const inBounds = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;
  const idx = (c, r) => r * COLS + c;

  const M = 0.52, H_STEP = STEP * 0.5;
  if(!sharedGrid)for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cx = getX(c), cz = getZ(r);
      if (cx < MIN_X || cx > MAX_X || cz < MIN_Z || cz > MAX_Z || (cz >= -22 && Math.abs(cx) > 22)) continue;
      const y = floorAt(cx, cz);
      let blocked = false;
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (cx + H_STEP + M > s.minX && cx - H_STEP - M < s.maxX &&
            cz + H_STEP + M > s.minZ && cz - H_STEP - M < s.maxZ &&
            y + 2 > s.minY && y < s.maxY) {
          blocked = true;
          break;
        }
      }
      if (!blocked) grid[idx(c, r)] = 1;
    }
  }

  let lastGC = -1, lastGR = -1;

  function setGoal(gx, gz) {
    let gc = getC(gx), gr = getR(gz);
    if (!inBounds(gc, gr)) return;

    if (!grid[idx(gc, gr)]) {
      let found = false;
      for (let d = 1; d < 40 && !found; d++) {
        for (let dx = -d; dx <= d && !found; dx++) {
          for (let dz = -d; dz <= d && !found; dz++) {
            if (Math.abs(dx) !== d && Math.abs(dz) !== d) continue;
            const nc = gc + dx, nr = gr + dz;
            if (inBounds(nc, nr) && grid[idx(nc, nr)]) {
              gc = nc; gr = nr; found = true;
            }
          }
        }
      }
      if (!found) return;
    }

    if (gc === lastGC && gr === lastGR) return;
    lastGC = gc; lastGR = gr;

    dist.fill(-1);
    let head = 0, tail = 0;
    const startIdx = idx(gc, gr);
    dist[startIdx] = 0;
    queue[tail++] = startIdx;

    const dirs = [-1, 0, 1, 0, 0, -1, 0, 1];
    while (head < tail) {
      const curr = queue[head++];
      const cc = curr % COLS, cr = (curr / COLS) | 0;
      const d = dist[curr] + 1;

      for (let i = 0; i < 8; i += 2) {
        const nc = cc + dirs[i], nr = cr + dirs[i + 1];
        if (inBounds(nc, nr)) {
          const nIdx = idx(nc, nr);
          if (grid[nIdx] && dist[nIdx] === -1) {
            dist[nIdx] = d;
            queue[tail++] = nIdx;
          }
        }
      }
    }
  }

  function free(x, z) {
    const c = getC(x), r = getR(z);
    if (!inBounds(c, r)) return false;
    const i = idx(c, r);
    return grid[i] === 1 && dist[i] !== -1;
  }

  function next(x, z) {
    const c = getC(x), r = getR(z);
    out.x = x; out.z = z;
    if (!inBounds(c, r)) return out;
    const curIdx = idx(c, r);
    const curD = dist[curIdx];
    if (curD <= 0) return out;

    let minCost = curD;
    let bestC = c, bestR = r;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const nc = c + dx, nr = r + dz;
        if (!inBounds(nc, nr)) continue;
        const nIdx = idx(nc, nr);
        const nd = dist[nIdx];
        if (nd === -1) continue;

        if (dx !== 0 && dz !== 0) {
          if (!grid[idx(c + dx, r)] || !grid[idx(c, r + dz)]) continue;
          const cost = nd + 0.414;
          if (cost < minCost) {
            minCost = cost;
            bestC = nc; bestR = nr;
          }
        } else if (nd < minCost) {
          minCost = nd;
          bestC = nc; bestR = nr;
        }
      }
    }

    out.x = getX(bestC);
    out.z = getZ(bestR);
    return out;
  }

  return { setGoal, next, free, fork:()=>createNavigation(solids,floorAt,bounds,grid) };
}
