import {buildUpper} from './towerUpper.js';
export function tower(g) {
  // --- PALETTE ---
  const C_DARK_TEAL   = 0x143030;
  const C_RUST_ORANGE = 0x4e3a27;
  const C_TANGERINE   = 0xff6812;
  const C_CABIN_ORANGE= 0xd85018;
  const C_ORANGE_DARK = 0xb84010;
  const C_TURQUOISE   = 0x0f5e66;
  const C_IVORY       = 0xf2ebe0;
  const C_DECK        = 0x242d2d;
  const C_ROOF_DARK   = 0x1e2727;
  const C_ROOF_LIGHT  = 0x283232;
  const C_STEEL_DARK  = 0x1b2222;
  const C_WHITE       = 0xffffff;
  const C_GLOW_EAVE   = 0xff9900;
  const C_GLOW_RED    = 0xff1100;
  const C_GLOW_SPOT   = 0xffea99;

  // --- 1. LEGS & SOLIDS ---
  // Four main vertical dark teal steel legs (y=0 to 6)
  g.box(-2.4, 3.0,  1.9, 0.28, 6.0, 0.28, C_DARK_TEAL);
  g.box( 2.4, 3.0,  1.9, 0.28, 6.0, 0.28, C_DARK_TEAL);
  g.box(-2.4, 3.0, -1.9, 0.28, 6.0, 0.28, C_DARK_TEAL);
  g.box( 2.4, 3.0, -1.9, 0.28, 6.0, 0.28, C_DARK_TEAL);

  g.solid(0, 3, 0, 5.3, 6, 4.1);
  // Metal Crossbeams (Horizontal perimeter beams at y=2.0, 4.0, 5.9)
  const beamY = [2.0, 4.0, 5.9];
  for (let i = 0; i < beamY.length; i++) {
    const y = beamY[i];
    // Front & Back
    g.box(0, y,  1.9, 4.9, 0.12, 0.15, C_RUST_ORANGE);
    g.box(0, y, -1.9, 4.9, 0.12, 0.15, C_RUST_ORANGE);
    // Left & Right
    g.box(-2.4, y, 0, 0.15, 0.12, 3.9, C_RUST_ORANGE);
    g.box( 2.4, y, 0, 0.15, 0.12, 3.9, C_RUST_ORANGE);
  }

  // Rusty Orange X-Braces
  // Left/Right sides: span Z=3.8, Y=2.0 -> rx = atan2(3.8, 2.0) = 1.086 rad, len = 4.29
  const sideTiers = [1.0, 3.0, 5.0];
  for (let i = 0; i < sideTiers.length; i++) {
    const y = sideTiers[i];
    // Left side
    g.box(-2.4, y, 0, 0.08, 4.29, 0.08, C_RUST_ORANGE,  1.086, 0, 0);
    g.box(-2.4, y, 0, 0.08, 4.29, 0.08, C_RUST_ORANGE, -1.086, 0, 0);
    // Right side
    g.box( 2.4, y, 0, 0.08, 4.29, 0.08, C_RUST_ORANGE,  1.086, 0, 0);
    g.box( 2.4, y, 0, 0.08, 4.29, 0.08, C_RUST_ORANGE, -1.086, 0, 0);
  }

  // Back side: span X=4.8, Y=2.0.
  for (let i = 0; i < sideTiers.length; i++) {
    const y = sideTiers[i];
    g.box(0, y, -1.9, 5.20, 0.08, 0.08, C_RUST_ORANGE, 0, 0,  0.395);
    g.box(0, y, -1.9, 5.20, 0.08, 0.08, C_RUST_ORANGE, 0, 0, -0.395);
  }

  // Lower maintenance room
  g.box(0,1.49,0,4.76,2.98,3.8,0x3e5449);
  g.box(0,2.88,0,5.3,.27,4.4,0x192933);
  g.box(0,1.26,1.93,2.4,2.52,.1,0x152322);
  for(let i=0;i<11;i++) g.box(0,.1+i*.21,2.01,2.15,.18,.07,0x3a4745);
  g.box(0,2.61,2.12,1.74,.095,.15,0xffcf73,0,0,0,true);
  for(let i=0;i<6;i++) g.box(-2.39,1.1+i*.16,0,.1,.09,2.55,0x162834);
  for(const side of [-1,1]){
    g.box(side*1.79,1.34,1.96,.14,1.5,.1,0xfab938);
    g.box(side*1.79,1.89,2.03,.15,.25,.04,0xffed81,0,0,0,true);
  }

  // --- 2. FOCAL POINT: LARGE TANGERINE BANNER ---
  // Banner backplate centered at z=2.61, y=4.9
  g.box(0, 4.9, 2.61, 2.8, 3.7, 0.06, C_TANGERINE);
  g.solid(0, 4.9, 2.61, 2.8, 3.7, 0.3);

  // Top & bottom white graphic trim stripes
  g.box(0, 6.6, 2.63, 2.8, 0.1, 0.04, C_WHITE);
  g.box(0, 3.2, 2.63, 2.8, 0.1, 0.04, C_WHITE);
  g.box(-1.35, 4.9, 2.63, 0.06, 3.5, 0.04, C_WHITE);
  g.box( 1.35, 4.9, 2.63, 0.06, 3.5, 0.04, C_WHITE);

  // Mounting struts attaching banner back to structure
  g.box(-1.2, 5.8, 2.25, 0.08, 0.08, 0.65, C_DARK_TEAL);
  g.box( 1.2, 5.8, 2.25, 0.08, 0.08, 0.65, C_DARK_TEAL);
  g.box(-1.2, 4.0, 2.25, 0.08, 0.08, 0.65, C_DARK_TEAL);
  g.box( 1.2, 4.0, 2.25, 0.08, 0.08, 0.65, C_DARK_TEAL);

  // Stenciled HUGE number '07'
  g.sign('07', 0, 4.74, 2.665, 2.6, 2.55, 'transparent', '#fff4d6');

  buildUpper(g);

  // --- 6. MAST, BEACON, ANTENNAS & WINDSOCK ---
  // Main Mast Pole
  g.cylinder(0, 10.4, 0, 0.05, 0.07, 2.1, 6, C_ROOF_LIGHT);

  // Warning Beacon
  g.cylinder(0, 11.48, 0, 0.12, 0.12, 0.16, 6, C_STEEL_DARK);
  g.box(0, 11.66, 0, 0.22, 0.26, 0.22, C_GLOW_RED, 0, 0, 0, true);
  g.cylinder(0, 11.82, 0, 0.13, 0.13, 0.06, 6, C_STEEL_DARK);

  // Antennas
  g.box(0, 10.8, 0, 1.2, 0.03, 0.03, 0x889999);
  g.box(0, 10.3, 0, 0.03, 0.03, 0.9, 0x889999);

  // Windsock
  g.box(0.5, 10.5, 0, 1.0, 0.04, 0.04, C_ROOF_DARK);
  g.cylinder(1.0, 10.5, 0, 0.18, 0.15, 0.3, 8, C_TANGERINE, 0, 0, -1.78);
  g.cylinder(1.3, 10.44, 0, 0.14, 0.10, 0.3, 8, C_WHITE, 0, 0, -1.78);
  g.cylinder(1.6, 10.36, 0, 0.09, 0.04, 0.3, 8, C_TANGERINE, 0, 0, -1.78);

  // --- 7. DETAILS: LADDER, SPOTLIGHT & EQUIPMENT ---
  // Ladder on left side (-X face, fully visible to main menu camera)
  // Stand clear of the balcony overhang and bridge the gap at the top.
  g.box(-4.51,6.11,0,.68,.18,.94,C_DECK);
  g.solid(-4.36,3.1,0,1.10,6.2,.82);
  g.solids.at(-1).ladder=true;
  for(const side of [-1,1]){
    g.box(-4.88,3.58,side*.4,.08,7.16,.08,0xffaa15);
    // Each brace reaches from the ladder rail to the actual corner support.
    const dx=2.48,dz=side*1.5;
    for(const y of [.35,3,5.9]){
      g.box(-3.64,y,side*1.15,Math.hypot(dx,dz),.07,.07,C_DARK_TEAL,0,-Math.atan2(dz,dx));
      g.box(-2.56,y,side*1.9,.06,.22,.24,C_STEEL_DARK);
      g.box(-4.88,y,side*.4,.12,.18,.15,C_STEEL_DARK);
    }
    g.solid(-4.53,6.67,side*.47,.7,.94,.06);
    g.box(-4.53,7.12,side*.45,.7,.07,.07,0xffaa15);
  }
  for(let i=1;i<=18;i++) g.box(-4.88,i*.34,0,.08,.062,.8,C_IVORY);

  // Front-Left Balcony Spotlight
  g.box(-2.6, 6.6, 2.2, 0.4, 0.06, 0.06, C_ROOF_LIGHT);
  g.cylinder(-2.8, 6.6, 2.3, 0.15, 0.1, 0.25, 6, C_ROOF_DARK, 0.4, -0.6, 0);
  g.box(-2.88, 6.53, 2.38, 0.22, 0.22, 0.04, C_GLOW_SPOT, 0.4, -0.6, 0, true);

  // AC / Generator unit on back-right balcony
  g.box(2.3, 6.45, -1.7, 0.7, 0.7, 0.8, 0x4a5d5d);
  g.cylinder(2.3, 6.45, -1.29, 0.25, 0.25, 0.03, 8, C_STEEL_DARK, 1.5708, 0, 0);

  // Utility Cables running down leg
  g.box(2.45, 3.0, 1.95, 0.03, 6.0, 0.03, C_STEEL_DARK);

  // Roof Corner Horn Siren
  g.cylinder(-2.5, 8.8, 1.9, 0.1, 0.06, 0.25, 6, C_DARK_TEAL, 0.2, 0.5, 0);
}
