export function buildUpper(g){
  const steel=0x143030,ivory=0xf2ebe0,orange=0xd85018,trim=0xb84010;
  g.box(0,5.95,0,8.5,.1,7.3,steel);
  g.box(0,6.05,0,8.4,.15,7.2,0x242d2d);
  g.solid(0,6.05,0,8.4,.3,7.2);
  // Open-air balcony. Leave a full-width landing opposite the ladder.
  for(const z of [-3.5,3.5]){
    for(const x of [-4.1,0,4.1])g.box(x,6.65,z,.08,1.05,.08,steel);
    g.box(0,7.15,z,8.3,.06,.08,ivory);
    g.box(0,6.65,z,8.3,.04,.04,0x4e3a27);
    g.solid(0,6.7,z,8.3,1,.08);
  }
  for(const x of [-4.1,4.1]){
    for(const z of [-2.08,2.08]){
      g.box(x,7.15,z,.08,.06,2.84,ivory);
      g.box(x,6.65,z,.04,.04,2.84,0x4e3a27);
      g.solid(x,6.7,z,.08,1,2.84);
    }
    if(x>0){
      g.box(x,7.15,0,.08,.06,1.32,ivory);
      g.box(x,6.65,0,.04,.04,1.32,0x4e3a27);
      g.solid(x,6.7,0,.08,1,1.32);
    }
  }
  // The room has an open west entrance, waist-high walls and no glass.
  const walls=[[0,-2.2,5.6,.14],[2.8,0,.14,4.4],
    [-1.85,2.2,1.9,.14],[1.85,2.2,1.9,.14],
    [-2.8,-1.5,.14,1.4],[-2.8,1.5,.14,1.4]];
  for(const [x,z,w,d] of walls){
    g.box(x,6.73,z,w,1.06,d,orange);
    g.solid(x,6.73,z,w,1.06,d);
    g.box(x,7.3,z,w+.03,.08,d+.03,ivory);
    for(const y of [6.4,6.7,7])g.box(x,y,z,w+.015,.035,d+.015,trim);
  }
  for(const x of [-2.8,2.8])for(const z of [-2.2,2.2]){
    g.box(x,7.45,z,.14,2.5,.14,ivory);
    g.solid(x,7.45,z,.14,2.5,.14);
  }
  for(const z of [-2.2,2.2])g.box(0,8.62,z,5.75,.14,.16,ivory);
  for(const x of [-2.8,2.8])g.box(x,8.62,0,.16,.14,4.4,ivory);
  for(const z of [-2.85,2.85])g.box(0,8.68,z,7,.04,.1,0xff9900,0,0,0,true);
  g.box(0,8.76,0,7.4,.12,6.1,0x1e2727);
  g.box(0,8.9,0,7.7,.16,6.4,0x283232);
  g.box(0,9.1,0,5.7,.24,4.5,0x1e2727);
  g.box(0,9.28,0,3.4,.12,2.6,0x283232);
  g.solid(0,8.82,0,7.7,.28,6.4);
}
