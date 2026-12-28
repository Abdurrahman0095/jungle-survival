import * as THREE from 'three';
import {part} from './robotParts.js';
import {buildGun,buildBlade,buildMagazine,buildBolt} from './weaponModels.js';
import {createCombo} from './combo.js';
import {createKatanaMotion} from './katana.js';
import {createShotEffects} from './shotEffects.js';
import {createBattle} from './battle.js';

export function createWeapons(scene,camera,canvas,sound,arena){
  // Snapshot arena geometry before adding the player, sky, decals and equipment.
  const surfaces=[];
  scene.traverse(o=>{if(o.isMesh && !o.material.transparent) surfaces.push(o);});
  const battle=createBattle(scene,camera,arena,sound);
  const effects=createShotEffects(scene);
  const muzzle=new THREE.Vector3(), endpoint=new THREE.Vector3();
  const ray=new THREE.Raycaster(), center=new THREE.Vector2();
  const marks=[], normal=new THREE.Vector3(), axis=new THREE.Vector3(0,0,1);
  const hole=new THREE.CircleGeometry(.046,12);
  const soot=new THREE.MeshBasicMaterial({color:0x241d19,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
  const gun=part(buildGun), blade=part(buildBlade);
  const magazine=part(buildMagazine);
  const bolt=part(buildBolt);
  gun.add(magazine,bolt);
  const handle=new THREE.Vector3();
  const handTurn=new THREE.Quaternion();
  const slideEvents=[[.26,'release'],[.87,'seat'],[1.16,'pull'],[1.31,'snap']];
  let idle=0;
  const front=new THREE.Vector3();
  const support={wrist:new THREE.Vector3(),grip:new THREE.Quaternion(),weight:0};
  let rise=0, drift=0,wallPose=0,wallSide=1;
  scene.add(camera);
  camera.add(gun,blade);
  const combo=createCombo(), animateBlade=createKatanaMotion(camera,blade);
  gun.visible=blade.visible=false;
  const flash=part(({glow})=>{
    glow(0,0,0,.063,.063,.15,0xffac20);
    glow(0,0,.038,.023,.11,.06,0xffed94);
    glow(0,0,.038,.11,.023,.06,0xffed94);
  });
  gun.add(flash);
  flash.position.set(0,.01,-.706);
  flash.scale.setScalar(.54);
  const hud=document.querySelector('#ammo');
  let active=false,held=false,press=false,melee=false,ammo=30,cool=0,reload=0,kick=0;
  function mode(next){
    active=next==='play';
    held=press=false;
    combo.cancelInput();
    if(next==='menu'){
      effects.reset();
      combo.reset();
      animateBlade(combo,0,0);
      gun.visible=blade.visible=false;
      ammo=30;
      melee=false;
      rise=drift=cool=reload=kick=0;
      wallPose=0;wallSide=1;
      for(const mark of marks) scene.remove(mark);
      marks.length=0;
      idle=0;
      flash.visible=false;
    }
  }
  canvas.addEventListener('mousedown',e=>{
    if(active && e.button===0) held=press=true;
  });
  document.addEventListener('mouseup',e=>{if(e.button===0) held=false;});
  document.addEventListener('keydown',e=>{
    if(!active || e.repeat || e.ctrlKey || e.altKey) return;
    if(['Digit1','Digit2','Numpad1','Numpad2'].includes(e.code)){
      const bladeSelected=e.code.endsWith('2');
      if(bladeSelected!==melee) combo.reset();
      melee=bladeSelected;
      held=press=false;
      if(melee) reload=0;
    }
    if(e.code==='KeyR' && !melee && ammo<30 && !reload) reload=1.5;
  });

  // Test centre first, then sample the direction of the sweep on either side.
  // Only cast against the full scene if a target lies on that ray.
  function slash(stage){
    camera.updateMatrixWorld();
    ray.far=2.15;
    for(const angle of [0,.12,-.12,.24,-.24,.36,-.36]){
      const horizontal=stage===2 ? 0 : angle;
      const vertical=stage===2 ? angle : stage===0 ? angle*.59 : 0;
      ray.ray.origin.copy(camera.position);
      ray.ray.direction.set(horizontal,vertical,-1).normalize().applyQuaternion(camera.quaternion);
      const candidate=ray.intersectObjects(battle.bodies,false)[0];
      if(!candidate) continue;
      const hit=ray.intersectObjects(surfaces,false)[0];
      if(!hit || candidate.distance<hit.distance){
        battle.hit(candidate.object,battle.run.damage+2);
        return;
      }
    }
  }

  function strike(){
    camera.updateMatrixWorld();
    ray.setFromCamera(center,camera);
    ray.far=180;
    const wall=ray.intersectObjects(surfaces,false)[0];
    const enemy=ray.intersectObjects(battle.bodies,false)[0];
    let hit=enemy && (!wall || enemy.distance<wall.distance) ? enemy : wall;
    if(hit)endpoint.copy(hit.point);else ray.ray.at(ray.far,endpoint);
    // Both the eye-to-muzzle and muzzle-to-target paths must clear the cover.
    flash.getWorldPosition(muzzle);
    const aimed=endpoint.clone();
    ray.ray.origin.copy(camera.position);
    ray.ray.direction.subVectors(muzzle,camera.position);
    ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
    const close=ray.intersectObjects(surfaces,false)[0];
    if(close) hit=close;
    else{
      ray.ray.origin.copy(muzzle);ray.ray.direction.subVectors(aimed,muzzle);
      ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
      const cover=ray.intersectObjects(surfaces,false)[0];
      if(cover && cover.distance<ray.far-.01)hit=cover;
    }
    if(!hit)return;
    endpoint.copy(hit.point);
    normal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
    if(normal.dot(ray.ray.direction)>0) normal.negate();
    if(hit===enemy){
      battle.hit(hit.object,battle.run.damage);
      return {distance:hit.distance};
    }
    const mark=marks.length===50 ? marks.shift() : new THREE.Mesh(hole,soot);
    mark.visible=false;
    mark.position.copy(hit.point).addScaledVector(normal,.004);
    mark.quaternion.setFromUnitVectors(axis,normal);
    if(!mark.parent) scene.add(mark);
    marks.push(mark);
    return {distance:hit.distance,mark};
  }

  const wrist=new THREE.Vector3(), grip=new THREE.Quaternion();
  function update(dt,m){
    effects.update(dt);
    const hit=m.hitX??m.hitZ;
    if(hit){
      const a=camera.rotation.y+Math.PI,C=Math.cos(a),S=Math.sin(a);
      const nx=m.hitX?hit.n:0,nz=m.hitX?0:hit.n;
      const lateral=C*nx-S*nz;
      const edge=(THREE.MathUtils.clamp(camera.position.x,hit.solid.minX,hit.solid.maxX)-camera.position.x)*C-
        (THREE.MathUtils.clamp(camera.position.z,hit.solid.minZ,hit.solid.maxZ)-camera.position.z)*S;
      wallSide=Math.abs(lateral)>.1?Math.sign(lateral):edge>.015?1:-1;
    }
    wallPose+=((hit && !m.climbing?1:0)-wallPose)*(1-Math.exp(-14*dt));
    m.weaponHand=wallPose>.04?-wallSide:-1;
    let fired=false, impact;
    cool=Math.max(0,cool-dt);
    kick=Math.max(0,kick-dt);

    idle+=dt;
    rise*=Math.exp(-5.3*dt);
    drift*=Math.exp(-10*dt);
    const aim=camera.rotation.x;
    camera.rotation.x=Math.min(1.56,aim+rise);
    camera.rotation.y+=drift;
    if(m.climbing) reload=0;
    if(reload){
      const elapsed=1.5-reload;
      for(const [time,event] of slideEvents){
        if(elapsed<time && elapsed+dt>=time) sound.latch(event);
      }
      reload=Math.max(0,reload-dt);
      if(reload<1e-8){ammo=30;reload=0;}
    }
    if(m.climbing){
      combo.reset();
      held=false;
    }else if(melee){
      if(combo.update(dt,press,held)) slash(combo.stage);
    }else if((held || press) && !reload && cool<1e-8 && ammo){
      fired=true;
      impact=strike();
      ammo--; cool=.125; kick=.16;
      sound.shot();
      rise=Math.min(.085,rise+.035);
      const sideways=(Math.random()-.5)*.02;
      drift+=sideways;
      camera.rotation.x=Math.min(1.56,aim+rise);
      camera.rotation.y+=sideways;
    }
    press=false;
    flash.visible=kick>.139;
    // A quick rearward impulse and a smaller forward rebound.
    const impulse=Math.max(0,.14-kick);
    const recoil=kick>0 ? Math.min(1,(.16-kick)/.02)*Math.exp(-25*impulse)*Math.cos(28*impulse) : 0;
    const age=1.5-reload;
    const ramp=(a,b)=>THREE.MathUtils.smoothstep(age,a,b);
    const tilt=ramp(0,.26)-ramp(1.31,1.5);
    const pull=ramp(.26,.55)-ramp(.59,.87);
    const reach=ramp(.87,1.035)-ramp(1.21,1.43);
    const rotate=ramp(.83,1.04)-ramp(1.29,1.5);
    const rack=ramp(1.035,1.16)-ramp(1.21,1.31);
    bolt.position.z=-.103+.121*rack+.085*(kick/.16)**3;
    magazine.position.set(-.085*pull,-.048-.35*pull,-.055+.06*pull);
    magazine.rotation.z=-.23*pull;
    const settle=1-tilt;
    const sway=.013*m.stride*Math.sin(m.phase)+.002*Math.sin(idle*1.9);
    const bob=settle*((.008+.006*m.run)*m.stride*Math.cos(m.phase*2)
      +.003*Math.sin(idle*2.7)-.034*m.landing+.013*m.air);
    gun.visible=!m.climbing && !melee;
    blade.visible=!m.climbing && melee;
    const down=THREE.MathUtils.smoothstep(-aim,.85,1.56);
    gun.position.set(.213-.098*tilt+.195*down+sway*settle,
      -.19+bob+.136*tilt+.132*down-.071*rotate-.013*rack,-.41-.025*tilt-.057*rotate+.072*recoil+.015*rack);
    gun.rotation.set(.05+.16*recoil+.09*tilt+.20*down-.04*rack,
      .136+.35*tilt+drift,-.91*tilt+.55*rotate+drift*3+sway*settle);
    // Keep the gun in the free hand and draw its muzzle back from the obstacle.
    gun.position.x+=(-.12-.24*(wallSide<0))*wallPose;
    gun.position.y-=.03*wallPose;
    gun.position.z+=.16*wallPose;
    gun.rotation.x+=1.5*wallPose;
    gun.rotation.z+=wallSide*.22*wallPose;
    gun.scale.setScalar(1-.15*wallPose);
    gun.position.x-=.06*(m.lean??0);
    gun.position.z+=.035*Math.abs(m.lean??0);
    gun.rotation.z-=.2*(m.lean??0);
    gun.rotation.y+=.08*(m.lean??0);
    // The ray resolves gameplay immediately. Start the visual at the current muzzle pose.
    if(fired){
      flash.getWorldPosition(muzzle);
      effects.start(muzzle,endpoint,impact ? normal : null,impact?.distance ?? ray.far,impact?.mark);
      effects.update(0);
    }
    animateBlade(combo,sway,bob);
    blade.position.x+=(wallSide>0?.14:-.14)*wallPose;
    blade.position.z+=.22*wallPose;
    blade.rotation.x+=1.34*wallPose;
    blade.rotation.z+=wallSide*.3*wallPose;
    blade.position.x-=.06*(m.lean??0);
    blade.rotation.z-=.2*(m.lean??0);
    support.weight=ramp(.02,.26)-ramp(.87,1.035);
    if(gun.visible){
      magazine.updateWorldMatrix(true,false);
      support.wrist.set(-.075,-.094,.05).applyMatrix4(magazine.matrixWorld);
      front.set(-.084,-.057,-.14).applyMatrix4(gun.matrixWorld);
      support.wrist.lerp(front,1-support.weight);
      // Follow the magazine, slide the hand to the handle and let go before it snaps back.
      bolt.updateWorldMatrix(true,false);
      handle.set(-.159,-.008,.025).applyMatrix4(bolt.matrixWorld);
      support.wrist.lerp(handle,reach);
      gun.getWorldQuaternion(support.grip);
      magazine.getWorldQuaternion(handTurn);
      support.grip.slerp(handTurn,support.weight);
      support.curl=1-.53*Math.max(Math.sin(support.weight*Math.PI),Math.sin(reach*Math.PI));
    }
    m.katana=blade.visible;
    if(blade.visible){
      blade.updateWorldMatrix(true,false);
      support.wrist.set(-.061,-.108,.039).applyMatrix4(blade.matrixWorld);
      blade.getWorldQuaternion(support.grip);
      support.curl=1;
    }
    m.support=(gun.visible || blade.visible) && wallPose<.04 ? support : null;
    const equipped=melee ? blade : gun;
    equipped.updateWorldMatrix(true,false);
    wrist.set(.061,.022,.039);
    if(!melee) wrist.set(.065,-.076,.155);
    wrist.applyMatrix4(equipped.matrixWorld);
    equipped.getWorldQuaternion(grip);
    m.weaponGrip={wrist,grip};
    const label=melee?'2　КАТАНА'+(combo.stage<0?'':'　'+(combo.stage+1)+' / 3'):reload?'ПЕРЕЗАРЯДКА　'+(Math.ceil(reload*10)/10).toFixed(1)+' с':
      '1　АВТОМАТ　'+ammo+' / 30'+(ammo?'':'　[R]');
    if(hud.textContent!==label) hud.textContent=label;
  }
  return {mode,update,battle};
}
