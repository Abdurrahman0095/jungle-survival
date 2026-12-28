import {buildBossArmor} from './variants.js';
const palette={gunner:0xff3914,blade:0x7944ff,tank:0xffbf09,boss:0x404552};
export function buildLeg({box,tube},kind) {
  tube(0,0,0,0,-.52,0,.082,0x353943);
  box(0,-.14,0,.18,.22,.21,0x151820);
  box(0,-.34,.04,.22,.21,.23,palette[kind]);
  box(0,-.53,.05,.255,.15,.39,0x141720);
  box(0,-.52,.24,.21,.056,.03,0xff6821);
}

export function buildEnemy({ box, tube, glow },kind) {
  const armor=palette[kind];
  if(kind==='boss') buildBossArmor({box,tube});
  // Pelvis / Lower Chassis
  box(0, 0.72, -0.02, 0.48, 0.28, 0.42, 0x111115);
  box(0, 0.72, 0.18, 0.3, 0.2, 0.12, armor);
  box(0,.88,0,.32,.18,.32,0x333944);

  // Upper Torso & Heavy Angular Armor
  box(0, 1.22, -0.02, 0.78, 0.65, 0.56, armor);
  box(0, 1.25, 0.24, 0.58, 0.5, 0.16, armor);
  box(0, 1.22, 0.31, 0.34, 0.34, 0.08, 0x111115);

  // Central Glowing Core
  box(0, 1.22, 0.34, 0.18, 0.18, 0.06, 0xff0000, 0, 0, 0, true);
  glow(0, 1.22, 0.35, 0.11, 0.11, 0.08, 0xff1100);

  // Back Unit & Exhaust Vents (Detailed Rear)
  box(0, 1.25, -0.32, 0.62, 0.58, 0.24, 0x111115);
  box(-0.18, 1.35, -0.42, 0.14, 0.32, 0.08, armor);
  box(0.18, 1.35, -0.42, 0.14, 0.32, 0.08, armor);
  glow(0, 1.15, -0.38, 0.22, 0.22, 0.22, 0xff4500);

  // Head & Red Visor (Visor at y=1.6m, Antenna top at 1.94m)
  box(0, 1.62, 0.02, 0.42, 0.32, 0.42, 0x111115);
  box(0, 1.76, 0.02, 0.48, 0.14, 0.44, armor);
  box(0, 1.6, 0.22, 0.36, 0.11, 0.06, 0xff0000, 0, 0, 0, true);
  glow(0, 1.6, 0.24, 0.16, 0.04, 0.04, 0xff0000);
  tube(-0.18, 1.78, 0.02, -0.28, 1.94, -0.08, 0.025, armor);
  tube(0.18, 1.78, 0.02, 0.28, 1.94, -0.08, 0.025, armor);

  // Shoulders & Arm Cannons (Total Width ~1.15m)
  if(kind==='blade'){
    for(const side of [-1,1]){
      box(side*.48,1.42,0,.26,.29,.45,armor,0,0,-.17*side);
      tube(side*.48,1.33,0,side*.54,1.06,.22,.11,0x151925);
      box(side*.54,1.03,.29,.21,.22,.31,armor);
      box(side*.54,1.02,.46,.17,.17,.16,0x242237);
    }
    return;
  }
  // Left Arm
  box(-0.48, 1.42, 0, 0.28, 0.28, 0.44, armor, 0, 0, 0.15);
  tube(-0.42, 1.32, 0, -0.52, 1.12, 0.08, 0.06, 0x111115);
  box(-0.54, 1.02, 0.1, 0.2, 0.24, 0.58, 0x111115);
  tube(-0.54, 1.02, 0.32, -0.54, 1.02, 0.76, 0.045, armor, 0.035);
  glow(-0.54, 1.02, 0.76, 0.055, 0.055, 0.055, armor);

  // Right Arm
  box(0.48, 1.42, 0, 0.28, 0.28, 0.44, armor, 0, 0, -0.15);
  tube(0.42, 1.32, 0, 0.52, 1.12, 0.08, 0.06, 0x111115);
  box(0.54, 1.02, 0.1, 0.2, 0.24, 0.58, 0x111115);
  tube(0.54, 1.02, 0.32, 0.54, 1.02, 0.76, 0.045, armor, 0.035);
  glow(0.54, 1.02, 0.76, 0.055, 0.055, 0.055, armor);
}

export function buildTurret({ box, tube }) {
  // Stationary Tripod Base (Height ~0.85m)
  box(0, 0.85, 0, 0.28, 0.18, 0.28, 0x222831);
  tube(0, 0.85, 0, 0, 0, -0.65, 0.045, 0x3a4754, 0.03);
  tube(0, 0.85, 0, -0.55, 0, 0.45, 0.045, 0x3a4754, 0.03);
  tube(0, 0.85, 0, 0.55, 0, 0.45, 0.045, 0x3a4754, 0.03);

  // Tripod Foot Pads
  box(0, 0.02, -0.65, 0.14, 0.04, 0.14, 0x1a202c);
  box(-0.55, 0.02, 0.45, 0.14, 0.04, 0.14, 0x1a202c);
  box(0.55, 0.02, 0.45, 0.14, 0.04, 0.14, 0x1a202c);

  // Swivel Mechanism Post
  tube(0, 0.85, 0, 0, 1.02, 0, 0.09, 0x3a4754);

}

export function buildHead({box,tube,glow}) {
  // Main Turret Body (Center y=1.15m, Max Height ~1.4m)
  box(0, 1.15, 0.05, 0.42, 0.34, 0.62, 0x222831);
  box(-0.24, 1.18, 0.05, 0.08, 0.28, 0.48, 0x3a4754, 0, 0, -0.08);
  box(0.24, 1.18, 0.05, 0.08, 0.28, 0.48, 0x3a4754, 0, 0, 0.08);

  // Ammo Box Attachment
  box(-0.28, 1.05, -0.05, 0.18, 0.22, 0.28, 0x1a202c);

  // Cyan Light Accents & Optics
  box(-0.26, 1.2, 0.05, 0.02, 0.05, 0.42, 0x00ffff, 0, 0, 0, true);
  box(0.26, 1.2, 0.05, 0.02, 0.05, 0.42, 0x00ffff, 0, 0, 0, true);
  box(0, 1.34, 0.12, 0.16, 0.06, 0.24, 0x00ffff, 0, 0, 0, true);
  glow(0, 1.34, 0.24, 0.1, 0.08, 0.1, 0x00ffff);

  // Machine Gun Barrels (y=1.15m pointing +Z to z=1.05m)
  tube(0, 1.15, 0.32, 0, 1.15, 0.52, 0.085, 0x1a202c);
  tube(-0.08, 1.15, 0.52, -0.08, 1.15, 1.05, 0.03, 0x3a4754, 0.025);
  tube(0.08, 1.15, 0.52, 0.08, 1.15, 1.05, 0.03, 0x3a4754, 0.025);

  // Barrel Heat-sinks & Muzzle Glow
  box(-0.08, 1.15, 0.78, 0.07, 0.07, 0.12, 0x00ffff, 0, 0, 0, true);
  box(0.08, 1.15, 0.78, 0.07, 0.07, 0.12, 0x00ffff, 0, 0, 0, true);
  glow(0, 1.15, 1.05, 0.14, 0.14, 0.14, 0x00ffff);
}
