import {floorAt,trailX} from './terrain.js';

export function buildCoverProps(g){
  const placed=[];
  const offsets=[[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6],[3.2,0],[-3.2,0],[0,3.2],[0,-3.2]];
  function site(x,z,w,d,h){
    for(const [dx,dz] of offsets){
      const px=x+dx,pz=z+dz;
      if(pz> -22 && (Math.abs(px)+w/2>19.5 || Math.abs(pz)+d/2>19.5))continue;
      if(pz< -2 && pz> -22 && px+w/2>4.5 && px-w/2<8.7)continue;
      if(pz< -22 && Math.abs(px-trailX(pz))<w/2+3)continue;
      const levels=[[-w/2,-d/2],[-w/2,d/2],[w/2,-d/2],[w/2,d/2]].map(([a,b])=>floorAt(px+a,pz+b));
      const y=Math.min(...levels);
      if(y<-.4 || Math.max(...levels)-y>.35)continue;
      if(g.solids.some(s=>s.minY<y+h+.1 && s.maxY>y &&
        px+w/2+1>s.minX && px-w/2-1<s.maxX && pz+d/2+1>s.minZ && pz-d/2-1<s.maxZ))continue;
      return {x:px,y,z:pz};
    }
    return null;
  }
  function crate(x,y,z){
    const size=1.4;
    g.box(x,y+.7,z,size,size,size,0x956039);
    for(const side of [-1,1]){
      for(let i=0;i<6;i++){
        g.box(x-.58+i*.232,y+.7,z+side*.704,.012,1.3,.018,0x4d321f);
        g.box(x+side*.704,y+.7,z-.58+i*.232,.018,1.3,.012,0x4d321f);
      }
      for(const dy of [.13,1.27]){
        g.box(x,y+dy,z+side*.735,1.48,.14,.08,0x593a24);
        g.box(x+side*.735,y+dy,z,.08,.14,1.48,0x593a24);
      }
      g.box(x,y+.7,z+side*.745,1.55,.105,.07,0xbe8a51,0,0,.65);
      g.box(x+side*.745,y+.7,z,.07,.105,1.55,0xbe8a51,-.65);
    }
    for(const dx of [-.61,.61])for(const dz of [-.61,.61])
      g.box(x+dx,y+.7,z+dz,.12,1.44,.12,0x463323);
    g.solid(x,y+.7,z,1.5,1.4,1.5);
    g.solids.at(-1).coverType='crate';
  }
  function boxes(x,z,stack){
    const p=site(x,z,1.55,1.55,stack*1.4);
    if(!p)return;
    for(let i=0;i<stack;i++)crate(p.x,p.y+i*1.4,p.z);
    placed.push({type:'crates',x:p.x,y:p.y,z:p.z,count:stack});
  }
  function wall(x,z,axis,length){
    const w=axis==='x'?length:.58,d=axis==='x'?.58:length;
    const p=site(x,z,w,d,2.4);
    if(!p)return;
    const count=Math.ceil(length/.24),spacing=length/count;
    const at=(t,depth=0)=>axis==='x'?[p.x+t,p.z+depth]:[p.x+depth,p.z+t];
    let min=Infinity,max=-Infinity;
    for(let i=0;i<count;i++){
      const [px,pz]=at(-length/2+spacing*(i+.5)),ground=floorAt(px,pz);
      min=Math.min(min,ground);max=Math.max(max,ground);
      const height=2.02+.055*Math.sin(i*2.7),color=[0x86552e,0x9c6636,0x744522,0xa57441][i%4];
      g.cylinder(px,ground+height/2-.06,pz,.14,.145,height+.12,7,color);
      g.cylinder(px,ground+height+.13,pz,0,.145,.3,4,0xc3965e,0,Math.PI/4);
      for(const y of [.57,1.35]){
        const [rx,rz]=at(-length/2+spacing*(i+.5),-.145);
        g.box(rx,ground+y,rz,axis==='x'?.24:.025,.035,axis==='x'?.025:.24,0x413423);
      }
    }
    for(const y of [.6,1.4]){
      const [px,pz]=at(0,.2);
      g.box(px,p.y+y,pz,axis==='x'?length+.08:.16,.13,axis==='x'?.16:length+.08,0x57391f);
    }
    g.solid(p.x,(min+max+2.05)/2,p.z,w,max-min+2.05,d);
    g.solids.at(-1).coverType='palisade';
    placed.push({type:'palisade',x:p.x,y:p.y,z:p.z,axis,length});
  }
  for(const [x,z,n] of [[-7.5,-1.5,2],[10.5,-5.5,1],[12.5,-1.5,2],[-5.5,10,1],
    [0,13,2],[14,10,1],[-16,-15.5,1],[12.5,-17,2],[1.5,-28,2],[12.5,-31,1],[-7,-41,2]])boxes(x,z,n);
  for(const [x,z,a,l] of [[-8.5,-16.5,'x',3.6],[14,-5,'z',3.8],[-16,5.5,'z',3.6],
    [-2.5,16.5,'x',3.8],[8,10,'x',3.5],[-8,8.5,'x',3.5],[1,-30,'z',3.6],[13,-38,'x',3.8]])wall(x,z,a,l);
  return placed;
}
