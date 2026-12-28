import * as THREE from 'three';
import { createGeometry } from './geometry.js';

// Batch the shapes of each rigid part once, using the same palette as the arena.
export function part(build, side) {
  const bone = new THREE.Group();
  const g = createGeometry(bone);
  function tube(ax,ay,az,bx,by,bz,r,color,end=r) {
    const dir = new THREE.Vector3(bx-ax,by-ay,bz-az);
    const length = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
    const rot = new THREE.Euler().setFromQuaternion(q);
    g.cylinder((ax+bx)/2,(ay+by)/2,(az+bz)/2,end,r,length,10,color,rot.x,rot.y,rot.z);
  }
  function shell(rows,color,sides=12,glow=false) {
    const rings = rows.map(([y,w,d,x=0,z=0]) => Array.from({length:sides},(_,i)=>{
      const a=i*2*Math.PI/sides;
      return [x+w*Math.sin(a),y,z+d*Math.cos(a)];
    }));
    const last=rings.at(-1);
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      for(let k=1;k<rings.length;k++){
        const a=rings[k-1], b=rings[k];
        g.tri(a[i],a[j],b[i],color,glow);
        g.tri(a[j],b[j],b[i],color,glow);
      }
      if(i && j){
        g.tri(rings[0][0],rings[0][j],rings[0][i],color,glow);
        g.tri(last[0],last[i],last[j],color,glow);
      }
    }
  }
  function ball(x,y,z,w,h,d,color,glow=false) {
    const rows = Array.from({length:9},(_,i)=>{
      const a=(i-4)*Math.PI/8;
      return [y+h*Math.sin(a),w*Math.cos(a),d*Math.cos(a),x,z];
    });
    shell(rows,color,12,glow);
  }
  build({box:g.box,tube,shell,ball,glow:(...args)=>ball(...args,true)},side);
  g.finish();
  return bone;
}
