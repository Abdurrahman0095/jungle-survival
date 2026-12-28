export function buildTracks({ box, tube }) {
  const DARK = 0x1f1f24;
  const TREAD = 0x111113;
  const GOLD = 0xe6b800;
  const YELLOW = 0xffcc00;
  const FRAME = 0x333338;

  const sideXs = [-0.55, 0.55];

  sideXs.forEach((x) => {
    const sign = x > 0 ? 1 : -1;

    box(x, 0.26, 0, 0.32, 0.44, 1.2, DARK);

    box(x, 0.5, 0, 0.34, 0.04, 1.24, TREAD);
    box(x, 0.02, 0, 0.34, 0.04, 1.24, TREAD);
    box(x, 0.26, 0.63, 0.34, 0.46, 0.04, TREAD);
    box(x, 0.26, -0.63, 0.34, 0.46, 0.04, TREAD);

    for(let i=0;i<5;i++) for(const end of [-1,1]) box(x,.06+i*.095,end*.66,.32,.034,.045,FRAME);
    const outerX = x + sign * 0.175;
    for (let z = -0.45; z <= 0.45; z += 0.3) {
      tube(outerX-.02*sign, .26,z, outerX+.012*sign, .26,z,.152,FRAME);
      tube(outerX, 0.26, z, outerX + sign * 0.02, 0.26, z, 0.12, GOLD);
    }

    box(x, 0.54, 0, 0.35, 0.05, 1.28, YELLOW);
    box(x, 0.48, 0.64, 0.35, 0.1, 0.04, YELLOW, 0.4, 0, 0);
    box(x, 0.48, -0.64, 0.35, 0.1, 0.04, YELLOW, -0.4, 0, 0);
  });

  box(0, 0.55, 0, 0.8, 0.15, 0.5, FRAME);
  box(0, 0.64, 0, 0.4, 0.06, 0.3, FRAME);
  tube(0, 0.55, -0.15, 0, 0.67, 0, 0.08, FRAME);
  tube(-0.4, 0.52, 0, 0.4, 0.52, 0, 0.06, GOLD);
}

export function buildSword({ box, tube }) {
  const SILVER = 0xd0d8e0;
  const CYAN = 0x00f5d4;
  const GUARD_COLOR = 0x222228;
  const WRAP = 0x111115;
  const WRAP_TAPE = 0x8899a6;
  const POMMEL = 0x44444c;

  tube(0, -0.22, 0, 0, 0.2, 0, 0.032, WRAP);
  box(0, -0.22, 0, 0.05, 0.03, 0.05, POMMEL);

  for (let y = -0.18; y < 0.18; y += 0.05) {
    box(0, y, 0, 0.048, 0.02, 0.048, WRAP_TAPE, 0, 0.2, 0.1);
  }

  box(0, 0.2, 0.01, 0.12, 0.015, 0.07, GUARD_COLOR);
  tube(0, 0.195, 0.01, 0, 0.205, 0.01, 0.05, 0xc0a030);

  const numSegments = 8;
  const startY = 0.2;
  const endY = 1.54;
  const totalH = endY - startY;
  const segH = totalH / numSegments;

  for (let i = 0; i < numSegments; i++) {
    const t1 = i / numSegments;
    const t2 = (i + 1) / numSegments;

    const y1 = startY + t1 * totalH;
    const y2 = startY + t2 * totalH;
    const cy = (y1 + y2) / 2;

    const z1 = Math.pow(t1, 1.5) * 0.12;
    const z2 = Math.pow(t2, 1.5) * 0.12;
    const cz = (z1 + z2) / 2;

    const width = 0.087 * (1 - t1 * 0.4);
    const depth = 0.042 * (1 - t1 * 0.5);

    box(0, cy, cz, depth, segH + 0.005, width, SILVER,Math.atan2(z2-z1,segH));

    const edgeZ = cz + width * 0.45;
    box(0, cy, edgeZ, depth * 0.6, segH + 0.005, 0.023, CYAN, Math.atan2(z2-z1,segH), 0, 0, true);
  }
}

export function buildBossArmor({ box, tube }) {
  const GOLD = 0xd4af37;
  const GRAPHITE = 0x2a2a2e;
  const DARK_METAL = 0x1a1a1c;
  const GLOW_RED = 0xff2200;

  box(0, 1.15, 0.38, 0.52, 0.35, 0.15, GRAPHITE);
  box(0, 1.22, 0.44, 0.42, 0.28, 0.08, GOLD);

  box(0,1.22,.49,.21,.16,.03,GLOW_RED,0,0,0,true);
  box(-0.3, 1.22, 0.32, 0.12, 0.38, 0.25, GRAPHITE, 0, 0.2, -0.1);
  box(0.3, 1.22, 0.32, 0.12, 0.38, 0.25, GRAPHITE, 0, -0.2, 0.1);

  tube(-0.2, 1.35, 0.45, 0, 1.1, 0.46, 0.02, GOLD);
  tube(0.2, 1.35, 0.45, 0, 1.1, 0.46, 0.02, GOLD);

  box(0, 1.76, 0.0, 0.36, 0.15, 0.36, GRAPHITE);
  box(-0.22, 1.82, 0.05, 0.06, 0.22, 0.06, GOLD, 0, 0, -0.3);
  box(0.22, 1.82, 0.05, 0.06, 0.22, 0.06, GOLD, 0, 0, 0.3);
  box(0, 1.88, 0.1, 0.08, 0.25, 0.06, GOLD, 0.2, 0, 0);

  [-0.48, 0.48].forEach((x) => {
    const sign = x > 0 ? 1 : -1;
    box(x, 1.48, 0.05, 0.28, 0.22, 0.38, GRAPHITE);
    box(x + sign * 0.08, 1.52, 0.05, 0.16, 0.18, 0.32, GOLD);

    box(x, 1.62, 0.1, 0.14, 0.14, 0.3, DARK_METAL);

    tube(x, 1.64, -0.2, x, 1.64, 0.65, 0.05, DARK_METAL);
    tube(x, 1.64, 0.1, x, 1.64, 0.67, 0.035, GOLD);
    tube(x, 1.64, 0.65, x, 1.64, 0.68, 0.04, GLOW_RED, 0.04);
  });
}
