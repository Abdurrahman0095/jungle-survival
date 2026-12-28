import * as THREE from 'three';

const up = new THREE.Vector3(0,1,0);

function createSparks(scene) {
  const count=48, dummy=new THREE.Object3D(), direction=new THREE.Vector3();
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),
    new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),count);
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.count=0;
  scene.add(mesh);
  const pool=Array.from({length:count},()=>({
    pos:new THREE.Vector3(), vel:new THREE.Vector3(), color:new THREE.Color(), life:0, age:0
  }));
  let next=0;
  function burst(position,normal,scale) {
    for(let i=0;i<12;i++){
      const p=pool[next];
      next=(next+1)%count;
      p.pos.copy(position).addScaledVector(normal,.012);
      p.vel.randomDirection();
      // Project into the tangent plane and kick away from the surface.
      p.vel.addScaledVector(normal,-p.vel.dot(normal)).normalize()
        .addScaledVector(normal,.12+Math.random()*.55).multiplyScalar((2+Math.random()*4)*scale);
      p.color.setHex(i%3===0 ? 0xfff8bf : i%3===1 ? 0xffb52f : 0xff7721);
      p.age=0;
      p.life=.14+Math.random()*.14;
      p.size=scale;
    }
  }
  function update(dt){
    mesh.count=0;
    for(const p of pool){
      p.age+=dt;
      if(p.age>=p.life) continue;
      p.vel.y-=9.8*dt;
      p.vel.multiplyScalar(Math.exp(-4*dt));
      p.pos.addScaledVector(p.vel,dt);
      const fade=1-p.age/p.life, width=.027*fade*p.size;
      dummy.position.copy(p.pos);
      dummy.quaternion.setFromUnitVectors(up,direction.copy(p.vel).normalize());
      dummy.scale.set(width,.036*p.vel.length()*fade,width);
      dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count,dummy.matrix);
      mesh.setColorAt(mesh.count++,p.color);
    }
    if(mesh.count){
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
    }
  }
  return {burst,update,reset(){for(const p of pool) p.life=0; mesh.count=0;}};
}

// Time to the visible surface only. Contact is resolved on the firing frame.
export function flightTime(distance){
  return distance<1.15 ? 0 : Math.min(.073,.051+distance*.0015);
}

export function createShotEffects(scene){
  const sparks=createSparks(scene);
  const from=new THREE.Vector3(), to=new THREE.Vector3(), normal=new THREE.Vector3();
  const a=new THREE.Vector3(), b=new THREE.Vector3(), dir=new THREE.Vector3();
  function glow(geometry,color,opacity){
    const material=new THREE.MeshBasicMaterial({color,opacity,transparent:true,
      blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
    const mesh=new THREE.Mesh(geometry,material);
    scene.add(mesh);
    mesh.visible=false;
    return mesh;
  }
  const streak=glow(new THREE.CylinderGeometry(1,.08,1,8),0xffad38,.83);
  const sphere=new THREE.IcosahedronGeometry(1,1);
  const head=glow(sphere,0xfffaca,1);
  const halo=glow(sphere,0xff8d1d,.38);
  const pop=glow(sphere,0xffd268,1);
  // One visual flight lasts less than the 125 ms minimum shot interval.
  let elapsed=0, duration=0, contact=false, depth=1, scale=1, sparkTime=1;
  let decal=null;
  function reset(){
    decal=null;
    duration=0;
    sparkTime=1;
    head.visible=halo.visible=streak.visible=pop.visible=false;
    sparks.reset();
  }
  function start(muzzle,end,faceNormal,distance,mark){
    decal=mark;
    from.copy(muzzle);
    to.copy(end);
    contact=!!faceNormal;
    if(contact) normal.copy(faceNormal);
    depth=distance;
    scale=THREE.MathUtils.clamp(distance*.13,.26,1.7);
    elapsed=0;
    duration=flightTime(distance) || .001;
    dir.subVectors(to,from).normalize();
    streak.quaternion.setFromUnitVectors(up,dir);
  }
  // Perspective correction keeps the moving tip readable from the shooter's view.
  function point(out,t){
    return out.lerpVectors(from,to,t/(depth*(1-t)+t));
  }
  function update(dt){
    sparks.update(dt);
    sparkTime+=dt;
    if(duration){
      elapsed+=dt;
      const t=Math.min(1,.36+.64*elapsed/duration);
      if(t<1 && duration>.001){
        point(a,Math.max(0,t-.48));
        point(b,t);
        streak.visible=head.visible=halo.visible=true;
        streak.position.lerpVectors(a,b,.5);
        streak.scale.set(.012,a.distanceTo(b),.012);
        head.position.copy(b);
        halo.position.copy(b);
        const radius=.012*(1+from.distanceTo(b)*.65);
        head.scale.setScalar(radius);
        halo.scale.setScalar(radius*2.35);
      }else{
        duration=0;
        streak.visible=head.visible=halo.visible=false;
        if(contact){
          if(decal) decal.visible=true;
          pop.position.copy(to).addScaledVector(normal,.015);
          sparkTime=0;
          sparks.burst(to,normal,scale);
          sparks.update(0);
        }
      }
    }
    pop.visible=sparkTime<.087;
    if(pop.visible){
      pop.scale.setScalar((.06+sparkTime*1.35)*scale);
      pop.material.opacity=1-sparkTime/.087;
    }
  }
  return {start,update,reset};
}
