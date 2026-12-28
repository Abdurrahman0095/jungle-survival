export function buildCrossing(g) {
  const deckWidth = 3.8;
  const deckHeight = 0.18;
  const deckCenterY = deckHeight / 2;
  const plankDepth = 0.485;
  const plankSpacing = 0.5;
  const numPlanks = 40;

  // deck planks
  for (let i = 0; i < numPlanks; ++i) {
    const z = -62.25 - i * plankSpacing;
    g.box(0, deckCenterY, z, deckWidth, deckHeight, plankDepth, [0x995831,0xa96a3d,0xc3894e,0x985732,0xa66c46][i%5]);
  }

  for(const x of [-1.85,1.85]){
    g.box(x,.21,-72,.22,.24,20,0x52382a);
    g.solid(x,-.38,-72,.22,2.9,20);
    g.box(x,1,-72,.1,.1,20,0x6a4e34);
    for(let i=1;i<20;i++){
      const length=.88+.02*(i-10)**2;
      g.box(x,.21+length/2,-62-i,.045,length,.045,0x9d703f);
    }
  }

  // suspension ropes (two sides)
  const ropeX = [1.85, -1.85];
  const ropeColor = 0x68462a;
  const segmentLen = 0.5;
  const numSegments = 40;
  for (const x of ropeX) {
    for (let i = 0; i < numSegments; ++i) {
      const zStart = -62 - i * segmentLen;
      const zEnd = zStart - segmentLen;
      const yStart = 1.05 + 0.02 * Math.pow(zStart + 72, 2);
      const yEnd = 1.05 + 0.02 * Math.pow(zEnd + 72, 2);
      const dy = yEnd - yStart;
      const midY = (yStart + yEnd) * 0.5;
      const midZ = (zStart + zEnd) * 0.5;
      const length = Math.hypot(segmentLen, dy);
      const rx = Math.atan2(dy, segmentLen);
      g.box(x, midY, midZ, 0.075, 0.075, length, ropeColor, rx, 0, 0);
    }
  }

  // timber pylons with gold caps and lanterns
  const pylonHeight = 3;
  const pylonCenterY = pylonHeight / 2;
  const pylonWidth = 0.5, pylonDepth = 0.5;
  const pylonColor = 0x62402c;
  const goldColor = "#FFD700";
  const lanternColor = 0xffe491;
  const pylons = [
    {x: 1.85, z: -62},
    {x: -1.85, z: -62},
    {x: 1.85, z: -82},
    {x: -1.85, z: -82}
  ];
  for (const p of pylons) {
    g.box(p.x, pylonCenterY, p.z, pylonWidth, pylonHeight, pylonDepth, pylonColor);
    g.solid(p.x,1.5,p.z,.5,3,.5);
    for(const y of [.5,2.65,3]) g.box(p.x,y,p.z,.54,.11,.54,0x31352a);
    g.box(p.x,3.24,p.z,.3,.38,.3,lanternColor,0,0,0,true);
    g.box(p.x,3.46,p.z,.45,.08,.45,0x2a322e);
    g.box(p.x,3.54,p.z,.17,.1,.17,goldColor);
  }

  // gate posts (visual + collider)
  const gatePostX = [4.4, 8.8];
  for(const x of gatePostX){
    g.box(x,2,-22,.66,4,1.06,0x1d3434);
    g.solid(x,2,-22,.72,4,1.16);
    for(const y of [.32,2.9]) g.box(x,y,-22,.74,.38,1.13,0xe89b22);
    g.box(x,1.68,-22,.12,1.8,1.1,0xc1ff6b,0,0,0,true);
  }
  g.solid(6.6,3.76,-22,5.25,1.24,1.2);
  g.box(6.6,3.8,-22,5.25,1,1.2,0x213031);
  g.box(6.6,4.36,-22,5.42,.15,1.35,0x17221e);
  g.box(6.6,3.27,-22,3.2,.08,.6,0xffeead,0,0,0,true);
  g.sign('ТРОПА  ↑',6.6,3.8,-21.38,4,.72,'#e5af28','#172824');
}
