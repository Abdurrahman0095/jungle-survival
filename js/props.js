export function addProps(g) {
  // Industrial Olive Concrete Walls (-22 to +22, 10 x 4.4m segments per side)
  // A continuous boundary covers the buttresses without catching on seams.
  // Its top is above the highest jump from a double crate stack.
  const WALL_HEIGHT = 6, WALL_DEPTH = 1.1;
  const WALL_COLOR = 0x4a522d;
  const CAP_COLOR = 0x363c20;
  const TRIM_COLOR = 0xe6b800;

  for (let i = 0; i < 10; i++) {
    const p = -19.8 + i * 4.4;

    // North & South (X-aligned)
    for (const z of [-22, 22]) {
      if (z === -22 && i === 6) continue; // Only the north gate is open.
      g.solid(p, WALL_HEIGHT/2, z, 4.4, WALL_HEIGHT, WALL_DEPTH);
      g.box(p, 1.5, z, 4.4, 3, 0.6, WALL_COLOR);
      g.box(p, 3.05, z, 4.4, 0.2, 0.75, CAP_COLOR);
      g.box(p, 2.85, z, 4.4, 0.1, 0.8, TRIM_COLOR);
      g.box(p, 1.4, z, 0.8, 2.8, 1.1, CAP_COLOR); // Central Buttress
    }

    // West & East (Z-aligned)
    for (const x of [-22, 22]) {
      g.solid(x, WALL_HEIGHT/2, p, WALL_DEPTH, WALL_HEIGHT, 4.4);
      g.box(x, 1.5, p, 0.6, 3, 4.4, WALL_COLOR);
      g.box(x, 3.05, p, 0.75, 0.2, 4.4, CAP_COLOR);
      g.box(x, 2.85, p, 0.8, 0.1, 4.4, TRIM_COLOR);
      g.box(x, 1.4, p, 1.1, 2.8, 0.8, CAP_COLOR); // Central Buttress
    }
  }

  // Cargo Crate Generator (1.65m detailed modular crates)
  const buildCrate = (cx, cy, cz, ry = 0) => {
    g.solid(cx, cy, cz, 1.65, 1.65, 1.65);
    // Warm Wood Body & Plank Lines
    g.box(cx, cy, cz, 1.61, 1.61, 1.61, 0xa97035, 0, ry, 0);
    g.box(cx, cy, cz, 1.62, 0.04, 1.62, 0x3a220f, 0, ry, 0);
    // Dark Steel Frame & Corner Reinforcements
    g.box(cx, cy, cz, 1.64, 1.62, 0.22, 0x22252a, 0, ry, 0);
    g.box(cx, cy, cz, 0.22, 1.62, 1.64, 0x22252a, 0, ry, 0);
    g.box(cx, cy + 0.76, cz, 1.655, 0.13, 1.655, 0x22252a, 0, ry, 0);
    g.box(cx, cy - 0.76, cz, 1.655, 0.13, 1.655, 0x22252a, 0, ry, 0);
    for(const dir of [-1,1]){
      g.box(cx+dir*.72,cy,cz,.13,1.56,1.63,0x35312a);
      g.box(cx,cy,cz+dir*.72,1.63,1.56,.13,0x35312a);
      g.box(cx,cy+dir*.4,cz,1.62,.02,1.62,0x543216);
    }
    // Diagonal Bracing
    g.box(cx, cy, cz, 0.08, 2.1, 1.635, 0x22252a, 0, ry, 0.785);
    g.box(cx, cy, cz, 0.08, 2.1, 1.635, 0x22252a, 0, ry, -0.785);
    // Neon Yellow Hazard Stripe
    g.box(cx, cy, cz, 1.66, 0.09, 1.66, 0xffd700, 0, ry, 0, true);
  };

  // Crate Stacks at requested coordinates
  const stacks = [
    [-11, 6, 0],
    [9, 5, 1],
    [-14, -3, 0],
    [13, -11, 2],
    [-12, 14, 1],
    [6, 15, 0],
    [-12.4, 1.8, 2], [2, 6, 1]
  ];

  stacks.forEach(([x, z, type]) => {
    buildCrate(x, 0.825, z);
    if (type === 0) {
      buildCrate(x, 2.475, z);
    } else if (type === 1) {
      buildCrate(x + 1.7, 0.825, z);
      buildCrate(x + 0.85, 2.475, z);
    } else {
      buildCrate(x, 0.825, z + 1.7);
      buildCrate(x, 2.475, z + 1.7);
    }
  });
}
