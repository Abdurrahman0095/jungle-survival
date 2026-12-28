export function grove(g, random) {
  const fg1 = 0x226440, fg2 = 0x428334, fg3 = 0x77a837;
  const brown = 0x654331, darkBrown = 0x5C4033;
  const red = 0xff4500, gold = 0xffd700;
  const tree = (x, y, z, h) => {
    // trunk
    g.cylinder(x, y+.37*h, z, 0.024*h, 0.057*h, 0.88*h, 7, brown);
    g.solid(x, y+.33*h, z, .094*h, .78*h, .094*h);
    // central foliage
    g.rock(x, y+0.9*h, z, 0.3*h, 0.21*h, 0.3*h, random()>.5?fg3:fg2);
    // four lobes
    for (let i=0;i<4;i++) {
      const a = i*Math.PI/2 + (random()*0.2 - 0.1);
      const dx = Math.sin(a)*0.19*h;
      const dz = Math.cos(a)*0.19*h;
      g.rock(x+dx, y+(.72+.14*random())*h, z+dz, .24*h, .16*h, .25*h, i%2?fg2:fg1, a);
    }
    // buttress roots
    for (let i=0;i<3;i++) {
      const a = random()*Math.PI*2;
      const r = 0.15*h;
      const rx = Math.cos(a)*r, rz = Math.sin(a)*r;
      g.tri([x+rx,y-.22,z+rz], [x+rz*.32,y-.18,z-rx*.32],[x,y+.27*h,z],darkBrown);
      g.tri([x+rx,y-.22,z+rz], [x-rz*.32,y-.18,z+rx*.32],[x,y+.27*h,z],brown);
    }
    // thin vines
    for (let i=0;i<2;i++) {
      const a = random()*Math.PI*2;
      const len = (.2+random()*.38)*h;
      const x0=x+Math.sin(a)*.205*h, z0=z+Math.cos(a)*.205*h;
      g.cylinder(x0,y+.8*h-len/2,z0,.04,.027,len,4,fg1);
      for(let j=0;j<7;j++){
        const top=y+.76*h-len*j/8;
        g.tri([x0,top,z0],[x0+(j%2?.28:-.24),top-.23,z0+.1],[x0,top-.12,z0],fg2);
      }
    }
  };
  const flowers = (x, y, z, size) => {
    // stem
    g.cylinder(x, y+size*.5, z, 0.02*size, 0.025*size, size, 6, brown);
    // main bloom
    g.rock(x, y+size, z, size*0.2, size*0.2, size*0.2, red);
    // decorative leaves
    for (let i=0;i<3;i++) {
      const a = i*Math.PI*0.5 + (random()*0.2 - 0.1);
      const dx = Math.sin(a)*size*0.2, dz = Math.cos(a)*size*0.2;
      g.tri([x,y+.5*size,z],[x+dx*2,y+size*1.1,z+dz*2],[x+dz,y+.86*size,z-dx],gold);
    }
  };
  return {tree, flowers};
}
