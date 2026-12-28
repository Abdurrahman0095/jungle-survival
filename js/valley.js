import {trailX,riverZ,riverWidth,elevation} from './terrain.js';
import {grove} from './grove.js';
import {jungle} from './flora.js';

export function buildValley(g, random) {
  const {palm,fern,grass}=jungle(g,random);
  const {tree,flowers}=grove(g,random);
  const tw=2;
  const palmP=0.0045, treeP=0.008, fernP=0.054, grassP=0.15, flowerP=0.009;
  const xmin=-78, xmax=78, zmin=-168, zmax=-22;
  const sand=[0xbf8e57,0xd7ac72,0xc39964,0xd7a765];
  const greens=[0x658737,0x709445,0x668135,0x70903b,0x799540];
  const pick=colors=>colors[Math.floor(random()*colors.length)];
  // Separate batches for each area keep unseen geometry out of the draw list.
  for(let xi=xmin;xi<xmax;xi+=32) for(let zi=zmin;zi<zmax;zi+=32){
    for(let x=xi;x<Math.min(xi+32,xmax);x++) for(let z=zi;z<Math.min(zi+32,zmax);z++){
      const path=Math.abs(x+.5-trailX(z+.5));
      const bank=Math.max(Math.abs(z+.5-riverZ(x+.5))-riverWidth(x+.5),x-24);
      const y0=elevation(x,z), y1=elevation(x+1,z), y2=elevation(x+1,z+1), y3=elevation(x,z+1);
      const a=[x,y0,z], b=[x+1,y1,z], c=[x+1,y2,z+1], d=[x,y3,z+1];
      const avgY=(y0+y1+y2+y3)/4;
      const onTrail=path<tw+random()*.55 && z>=-148;
      const palette=avgY<-1.12 ? [0x45887b,0x527e69] :
        onTrail || bank<1.4 ? sand : greens;
      g.tri(a,c,b,pick(palette));
      g.tri(a,d,c,pick(palette));
      if(onTrail){
        if(bank>1 && random()<.12)g.rock(x,y0,z,.1,.047,.07,0x827359);
        continue;
      }
      if(bank<.72 || path<2.6 || (x>=19&&x<=36 && Math.abs(z+72)<15)) continue;
      const clear=(x>=-2&&x<=26&&Math.abs(z+72)<12) || (x>0&&x<19&&z<-52&&z>-65);
      const nearPath=path<8;
      // Leave a view down the valley from the crest, above the second canopy.
      const sightline=z<-85 && z>-151 && Math.abs(x-10)<6+(z+151)*.23;
      const scale=sightline ? Math.min(1,.17+(z+151)*.008) : 1;
      if(!clear && path>3.6){
        if(random()<palmP*(nearPath?3:1)) palm(x,z,(7+random()*9)*scale,true,y0-.12);
        else if(random()<treeP*(nearPath?2:1)) tree(x,y0,z,(7+random()*10)*scale);
        else if(random()<.006){
          const r=(.8+random()*1.7)*scale;
          g.rock(x,y0,z,r,r*.86,r*.9,0x526554,random()*2);
          g.solid(x,y0,z,r*1.6,r*1.55,r*1.5);
        }
      }
      if(random()<fernP*(nearPath?4:1))fern(x,z,.6+random()*1.35,y0-.09);
      if(random()<grassP*(nearPath?2:1))grass(x,z,.24+random()*.4,y0-.06);
      if(random()<flowerP*(nearPath?4:1))flowers(x,y0-.06,z,.55+random()*.8);
    }
    g.finish();
  }
  // Cliff-lined boundary. The existing base occupies the central southern edge.
  for(const side of [-1,1]){
    g.solid(side*67,10,-90,2,48,138);
    g.solid(side*45,10,-21,46,48,2);
    for(let z=-162;z<=-22;z+=7) mountain(side*76,z);
    for(let p=30;p<80;p+=7) mountain(side*p,-13);
  }
  g.solid(0,10,-157,140,48,2);
  for(let x=-70;x<=70;x+=8) mountain(x,-166);
  function mountain(x,z){
    const height=16+random()*19;
    g.rock(x,2,z,12,height,12,0x37534c,random());
    g.rock(x,height*.67,z,8,height*.36,8,0x38694a,random());
  }

  // A rocky stepped escarpment behind the cascade.
  for(let i=-4;i<=4;i++){
    const z=-72+i*4.4;
    const h=Math.abs(i)<2 ? 14 : 14+random()*9;
    const x=29-Math.abs(i)*1.35;
    g.rock(x+1.6,4,z,6,h*.68,5.1,i%2?0x4d635e:0x394f4a,random());
    g.rock(x+2,h*.85,z,6.1,h*.22,4.4,0x49654f,random());
    g.solid(x,7,z,9,23,4.7);
    palm(x+1,z,4+random()*6,false,h*.96);
    for(let j=0;j<4;j++) fern(x-3+random()*3,z+j*1.12,2+random(),h*.9);
  }
  g.box(28,6,-72,6.2,15.9,12,0x394e48);
  g.box(27,13.96,-72,4.1,.08,11,0x54d9d4);
  for(let i=0;i<30;i++){
    const z=-72+(i%2?1:-1)*(6+random()*4);
    const x=16+random()*6,r=.5+random()*1.8;
    g.rock(x,-.5,z,r,r*.85,r,0x415550,random());
    g.solid(x,-.65,z,r*1.52,r*1.65,r*1.52);
    if(i%3===0) fern(x,z,1.3,-.74+r*.74);
  }
  // Vines drape down both rock faces, clear of the stream.
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const z=-72+side*(6.3+i*.82), x=24.6-i*.39, y=12+random()*2;
      const length=3+random()*6;
      g.rock(x+1.4,y,z,2.1,1.35,1.6,0x38683b);
      g.cylinder(x,y-length/2,z,.05,.04,length,5,0x2a5534);
      for(let j=0;j<length*1.7;j++){
        const top=y-.58*j;
        g.tri([x,top,z],[x-.4,top-.73,z+(j%2?.46:-.46)],[x,top-.37,z],j%2?0x578937:0x397b39);
      }
    }
    for(let i=0;i<26;i++){
      const x=4+random()*15,z=-72+side*(riverWidth(x)+random()*.65);
      const r=.09+random()*.43;
      g.rock(x,elevation(x,z)-.06,z,r,r*.62,r*.79,0x62766a,random()*2);
    }
  }
  // The summit marker is visible from the last bend.
  const summit=elevation(9,-149);
  g.cylinder(9,summit+2,-149,.068,.11,4.6,7,0x423e31);
  g.solid(9,summit+2,-149,.21,4.6,.21);
  g.tri([9,summit+4.23,-149],[11.3,summit+3.84,-149.35],[9,summit+3.32,-149],0xff6422);
  g.box(9,summit+4.35,-149,.19,.2,.19,0xffd469,0,0,0,true);
  // Painted trail markers also point out the way back at night.
  for(const z of [-31,-42,-53,-60,-85,-95,-107,-120,-132,-146]){
    const x=trailX(z)+2.75, y=elevation(x,z);
    g.box(x,y+.62,z,.16,1.46,.16,0x493423);
    g.box(x,y+1.18,z,.18,.23,.18,0xffaf35,0,0,0,true);
    g.box(x,y+1.34,z,.22,.07,.22,0x353934);
  }
  g.finish();
}
