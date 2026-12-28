import * as THREE from 'three';

export function createEnemyShots(scene){
  const pool=[],up=new THREE.Vector3(0,1,0),tip=new THREE.Vector3(),tail=new THREE.Vector3();
  const tube=new THREE.CylinderGeometry(1,1,1,6),ball=new THREE.IcosahedronGeometry(1,1);
  let next=0;
  function mesh(geometry){
    const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({transparent:true,
      blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));
    m.visible=false;scene.add(m);return m;
  }
  function acquire(){
    const free=pool.find(p=>!p.active);
    if(free)return free;
    if(pool.length>=96)return pool[next++%96];
    const p={from:new THREE.Vector3(),to:new THREE.Vector3(),dir:new THREE.Vector3(),
      path:mesh(tube),streak:mesh(tube),head:mesh(ball),flash:mesh(ball),impact:mesh(ball)};
    pool.push(p);return p;
  }
  function draw(p){
    const travel=Math.min(p.length,p.age*90),arrived=p.age>=p.duration;
    tip.copy(p.from).addScaledVector(p.dir,travel);
    tail.copy(p.from).addScaledVector(p.dir,Math.max(0,travel-2.7));
    p.path.visible=travel>.001;
    p.path.position.lerpVectors(p.from,tip,.5);
    p.path.scale.set(.026,Math.max(.001,travel),.026);
    p.path.material.opacity=.42*Math.max(0,1-Math.max(0,p.age-p.duration)/.32);
    p.streak.visible=p.head.visible=!arrived;
    p.streak.position.lerpVectors(tail,tip,.5);
    p.streak.scale.set(.047,Math.max(.06,tail.distanceTo(tip)),.047);
    p.head.position.copy(tip);p.head.scale.setScalar(.085);
    p.flash.visible=p.age<.09;
    p.flash.position.copy(p.from).addScaledVector(p.dir,.06);
    p.flash.scale.setScalar(.13+.09*Math.max(0,1-p.age/.09));
    p.flash.material.opacity=Math.max(0,1-p.age/.09);
    const hitAge=p.age-p.duration;
    p.impact.visible=hitAge>=0 && hitAge<.12;
    p.impact.position.copy(p.to).addScaledVector(p.dir,-.04);
    p.impact.scale.setScalar(.1+Math.max(0,hitAge)*1.3);
    p.impact.material.opacity=Math.max(0,1-hitAge/.12);
  }
  function hide(p){for(const key of ['path','streak','head','flash','impact'])p[key].visible=false;p.active=false;}
  function fire(from,to,friendly){
    const p=acquire();hide(p);
    p.from.copy(from);p.to.copy(to);p.dir.subVectors(to,from);p.length=p.dir.length();
    if(p.length<.001)return;
    p.dir.normalize();p.age=0;p.duration=p.length/90;p.active=true;
    for(const key of ['path','streak','flash','impact']){
      p[key].material.color.setHex(friendly?0x46eaff:0xff781a);
      p[key].quaternion.setFromUnitVectors(up,p.dir);
    }
    p.head.material.color.setHex(friendly?0xcfffff:0xfff1a3);
    draw(p);
    return p.duration;
  }
  function update(dt){
    for(const p of pool)if(p.active){
      p.age+=Math.max(0,Math.min(dt,.1));
      if(p.age>p.duration+.32)hide(p);else draw(p);
    }
  }
  return {fire,update,reset(){for(const p of pool)hide(p);}};
}
