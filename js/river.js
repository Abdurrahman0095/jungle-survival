import * as THREE from 'three';
import {riverZ, riverWidth} from './terrain.js';

export function createRiver(scene, random) {
  const ov=0.65,xS=-84,xE=25,dx=1,nX=Math.round((xE-xS)/dx)+1,nZ=16,gV=nX*nZ;
  const gPos=new Float32Array(gV*3),gCol=new Float32Array(gV*3);
  const lZ=new Float32Array(nX),rZ=new Float32Array(nX);
  const y0=-0.86,teal=new THREE.Color(0x087d87),aqua=new THREE.Color(0x4ad8c4);
  for(let i=0;i<nX;i++){
    const x=xS+i*dx,cz=riverZ(x),hw=riverWidth(x),t=hw+ov;
    lZ[i]=cz-t;rZ[i]=cz+t;
    const ioff=i*nZ;
    for(let j=0;j<nZ;j++){
      const z=lZ[i]+(j/(nZ-1))*(rZ[i]-lZ[i]);
      const vi=(ioff+j)*3;gPos[vi]=x;gPos[vi+1]=y0;gPos[vi+2]=z;
      const f=j/(nZ-1);
      const col=teal.clone().lerp(aqua,Math.pow(Math.abs(2*f-1),2));
      col.multiplyScalar(.84+.3*random()).toArray(gCol,vi);
    }
  }
  const dPos=[],dCol=[];
  for(let i=0;i<nX-1;i++){
    for(let j=0;j<nZ-1;j++){
      const a=i*nZ+j,b=a+1,c=a+nZ,d=c+1;
      const tint=.9+random()*.2;
      for(const src of [a,b,c,b,d,c]){
        const v=src*3;
        dPos.push(gPos[v],gPos[v+1],gPos[v+2]);
        dCol.push(gCol[v]*tint,gCol[v+1]*tint,gCol[v+2]*tint);
      }
    }
  }
  const geom=new THREE.BufferGeometry();
  const posAttr=new THREE.Float32BufferAttribute(dPos,3);
  const colAttr=new THREE.Float32BufferAttribute(dCol,3);
  geom.setAttribute('position',posAttr);
  geom.setAttribute('color',colAttr);
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geom,mat);
  geom.computeVertexNormals();
  mesh.receiveShadow=true;
  scene.add(mesh);
  const foam=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
    new THREE.MeshLambertMaterial({color:0xb1fff3}),310);
  scene.add(foam);
  const flecks=Array.from({length:foam.count},()=>({
    offset:random()*100, bank:(random()-.5)*1.92, size:.18+random()*.85
  }));
  const dummy=new THREE.Object3D();
  let time=0;
  function level(x,z){
    return y0+.045*Math.sin(x*1.7+time*2.7+z*.6)+.025*Math.cos(z*2.2+x+.9*time);
  }
  return dt=>{
    time+=dt;
    for(let i=0;i<posAttr.count;i++){
      posAttr.setY(i,level(posAttr.getX(i),posAttr.getZ(i)));
    }
    posAttr.needsUpdate=true;
    for(let i=0;i<flecks.length;i++){
      const f=flecks[i], x=20-(f.offset+time*(1.9-.6*Math.abs(f.bank)))%100;
      const z=riverZ(x)+riverWidth(x)*f.bank;
      dummy.position.set(x,level(x,z)+.034,z);
      dummy.scale.set(f.size*(1+.3*Math.sin(time*3+i)),.015,.035+.06*f.size);
      dummy.rotation.y=-Math.atan2(riverZ(x+.5)-riverZ(x-.5),1);
      dummy.updateMatrix();
      foam.setMatrixAt(i,dummy.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
  };
}
