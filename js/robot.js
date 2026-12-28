import * as THREE from 'three';
import { part } from './robotParts.js';
import * as armor from './robotArmor.js';
import {sampleStep,solePivot} from './gait.js';

const {clamp,lerp} = THREE.MathUtils;
const down = new THREE.Vector3(0,-1,0);
const hidden = new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:false});
const dir = new THREE.Vector3(), pole = new THREE.Vector3();
const palm = new THREE.Quaternion(), turn = new THREE.Euler();

// Solve a two-link chain with its elbow pointed out and down.
function poseArm({upper,lower,hand,s}) {
  const shoulder=upper.position, elbow=lower.position, wrist=hand.position;
  dir.subVectors(wrist,shoulder);
  const d=clamp(dir.length(),.04,.609);
  dir.normalize();
  const along=(.32**2+d*d-.29**2)/(2*d);
  pole.set(s*.55,-1,-.28);
  pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  elbow.copy(shoulder).addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(.32**2-along**2));
  wrist.copy(shoulder).addScaledVector(dir,d);
  upper.quaternion.setFromUnitVectors(down,dir.subVectors(elbow,shoulder).normalize());
  lower.quaternion.setFromUnitVectors(down,dir.subVectors(wrist,elbow).normalize());
}

function poseLeg({thigh,shin,shoe},height,z,lift,advance,toe,lateral) {
  thigh.position.y=height;
  thigh.position.z=z;
  const vertical=height-.1-lift, reach=advance-z;
  const drop=lateral===undefined?vertical:Math.hypot(vertical,lateral);
  if(lateral!==undefined) thigh.rotation.set(0,0,Math.atan2(lateral,vertical),'ZXY');
  const d=clamp(Math.hypot(drop,reach),.031,.83);
  thigh.rotation.x=-Math.atan2(reach,drop)-Math.acos(clamp((.43**2+d*d-.4**2)/(.86*d),-1,1));
  shin.rotation.x=Math.acos(clamp((d*d-.43**2-.4**2)/(.86*.4),-1,1));
  // Cancel both the knee bend and side tilt so the sole is level on contact.
  shoe.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert();
  shoe.rotateX(toe);
}

// A collision normal points into the obstacle. Project a palm-sized target
// onto that face and clamp to its edges, including the top of a low crate.
function contact(limbs,root,b,nx,nz,eye) {
  const {x,z}=root.position, a=root.rotation.y;
  const C=Math.cos(a), S=Math.sin(a);
  const lateral=C*nx-S*nz, forward=S*nx+C*nz;
  const edge=(clamp(x,b.minX,b.maxX)-x)*C-(clamp(z,b.minZ,b.maxZ)-z)*S;
  const s=Math.abs(lateral)>.1 ? Math.sign(lateral) : edge>.015 ? 1 : -1;
  const limb=limbs.find(l=>l.s===s);
  if(limb.contact && forward<limb.facing) return;
  const px=(nx ? (nx>0?b.minX:b.maxX) : clamp(x+C*s*.157+S*.35,b.minX,b.maxX))-nx*.03-x;
  const pz=(nz ? (nz>0?b.minZ:b.maxZ) : clamp(z-S*s*.157+C*.35,b.minZ,b.maxZ))-nz*.03-z;
  const top=b.maxY-root.position.y;
  // Below chest height, place the palm flat on top instead of reaching down the side.
  const over=top<eye-.24;
  const py=over ? top+.033 : clamp(eye-.15,b.minY-root.position.y+.015,top-.17);
  limb.tilt=over ? Math.PI/2 : 0;
  limb.contact=true;
  limb.facing=forward;
  limb.target.set(px*C-pz*S,py,px*S+pz*C);
  limb.twist=Math.atan2(lateral,forward);
}

export function createRobot(scene) {
  const root=new THREE.Group(), torso=part(armor.torso), head=part(armor.helmet);
  scene.add(root);
  const waist=part(armor.waist);
  root.add(torso,head,waist);
  const limbs=[1,-1].map(s=>{
    const thigh=part(armor.thigh,s), shin=part(armor.shin,s), shoe=part(armor.shoe,s);
    const upper=part(armor.upperArm,s), lower=part(armor.forearm,s), hand=part(armor.hand,-s);
    const fingers=part(armor.fingers,-s), tips=part(armor.fingertips,-s);
    fingers.position.y=-.091;
    tips.position.y=-.05;
    const thumb=part(armor.thumb,-s), wrapped=part(armor.wrappedThumb,-s);
    hand.add(fingers,thumb,wrapped);
    fingers.add(tips);
    root.add(thigh,upper,lower,hand);
    thigh.add(shin);
    shin.add(shoe);
    shin.position.y=-.43;
    shoe.position.y=-.4;
    return {s,fingers,tips,thumb,wrapped,thigh,shin,shoe,upper,lower,hand,target:new THREE.Vector3(),weight:0,twist:0,tilt:0};
  });
  const fill=new THREE.PointLight(0xfff6ed,7,4);
  fill.position.set(-7.5,1.52,16.35);
  scene.add(fill);
  // The helmet still casts a shadow in first person.
  const masks=head.children.map(mesh=>[mesh,mesh.material]);
  let inMenu;
  function showMenu(menu) {
    if(menu===inMenu) return;
    inMenu=fill.visible=menu;
    for(const [mesh,material] of masks) mesh.material=menu?material:hidden;
    if(!menu) return;
    root.position.set(-6.65,0,14.18);
    root.rotation.y=.27;
    torso.position.set(0,.874,0);
    waist.position.copy(torso.position);
    waist.rotation.set(0,0,0);
    torso.scale.y=1;
    torso.rotation.set(.12,-.15,-.055);
    head.position.set(.04,1.617,.096);
    head.rotation.set(.17,-.43,-.09);
    for(const l of limbs) {
      const {s,thigh,upper,hand}=l;
      l.thumb.visible=true;
      l.wrapped.visible=false;
      l.weight=l.fingers.rotation.x=l.tips.rotation.x=0;
      thigh.position.x=s*.119;
      thigh.rotation.set(0,0,s*.15,'XYZ');
      poseLeg(l,.874,0,0,s*.188,0);
      upper.position.set(s*.278+.026,1.366-s*.02,.057+s*.04);
      hand.position.set(s*.37,.91+s*.075,.235-s*.15);
      hand.rotation.set(-.44,-s*1.12,s*.13);
      poseArm(l);
    }
  }

  function update(dt,camera,m) {
    showMenu(false);
    const {eye,phase,stride,run,slide,air}=m;
    const crouch=(1.68-eye)/.68;
    const stepWeight=stride*(1-slide)*(1-air);
    const shift=m.climbing ? .028*Math.cos(m.groundY*Math.PI/.34) : -.033*Math.cos(phase)*stepWeight;
    const twist=.067*Math.sin(phase)*m.forward;
    const lean=.032*m.side-.018*Math.cos(phase)*stepWeight;
    const dip=(.06+.066*Math.sin(phase+.12*run)**2)*stepWeight*(1-crouch);
    const lookingDown=THREE.MathUtils.smoothstep(-camera.rotation.x,1,1.56)*(1-slide);
    const back=-.244-.06*crouch+.204*slide+.15*stepWeight;
    let hip=m.climbing ? .795 : .879-.489*crouch-.14*slide-dip-.068*m.landing;
    for(const l of limbs){
      if(m.climbing) break;
      const step=sampleStep(phase,l.s,run,crouch);
      const toe=step.toe*m.forward*stepWeight;
      const pivot=solePivot(toe);
      const walkZ=back+step.z*m.forward+pivot.z;
      l.advance=lerp(.018,walkZ,stepWeight)+air*l.s*.105;
      l.lift=(step.lift+pivot.lift)*stepWeight+air*(.122+l.s*.055);
      l.toe=toe-.18*air;
      l.lateral=l.s*.031-shift+.21*m.side*step.z*stepWeight;
      // Lower the pelvis for the longest reach instead of dragging the heel.
      const reach2=(l.advance-back)**2+l.lateral**2;
      hip=Math.min(hip,.1+l.lift+Math.sqrt(Math.max(0,.824**2-reach2)));
    }
    root.position.set(camera.position.x-(m.leanX??0),m.groundY,camera.position.z-(m.leanZ??0));
    root.rotation.y=camera.rotation.y+Math.PI;
    torso.position.set(shift,hip,back);
    waist.position.copy(torso.position);
    torso.position.x-=.12*(m.lean??0);
    waist.rotation.set(0,-twist,lean*.6);
    // Keep the breastplate behind the eyes as the pelvis folds towards the knees.
    torso.scale.y=(eye-hip-.26)/.54;
    const shoulderZ=-.244-.104*lookingDown;
    torso.rotation.set((shoulderZ-back)/(.49*torso.scale.y)+.046*run+.068*m.landing,twist,lean+.2*(m.lean??0));
    head.position.set(-.48*(m.lean??0),eye-.075*Math.abs(m.lean??0),-.16);
    head.rotation.set(-camera.rotation.x,0,0);
    for(const l of limbs) l.contact=false;
    if(m.hitX) contact(limbs,root,m.hitX.solid,m.hitX.n,0,eye);
    if(m.hitZ) contact(limbs,root,m.hitZ.solid,0,m.hitZ.n,eye);
    const blocked=limbs.some(l=>l.contact && l.facing>.45);
    for(const l of limbs) {
      const {s,thigh,upper,hand}=l;
      const swing=s*Math.sin(phase)*stride*(1-slide);
      thigh.position.x=shift+s*(.115+.025*slide);
      if(m.climbing){
        thigh.rotation.set(0,0,s*.04-shift,'XYZ');
        // Keep the planted sole on a rung, then draw it back for the next step.
        const parity=s>0 ? 1 : 0;
        const cycle=((m.groundY+.19)/.34-parity)/2;
        const from=Math.floor(cycle);
        const progress=THREE.MathUtils.smoothstep(cycle-from,.25,.75);
        const arc=Math.sin(progress*Math.PI);
        const foot=clamp((2*(from+progress)+parity)*.34,0,6.12);
        poseLeg(l,hip,back,foot-m.groundY+.031+.045*arc,.158-.12*arc,-.18*arc);
      }else{
        poseLeg(l,hip,back,lerp(l.lift,.102+s*.04,slide),
          lerp(l.advance,blocked ? .02 : .696+s*.027,slide),lerp(l.toe,-.99,slide),
          lerp(l.lateral,s*.014,slide));
      }

      upper.position.set(s*.288+shift*.5,eye-.27-dip*.4-.035*m.landing+s*lean*.26,shoulderZ-s*twist*.27);
      upper.position.x-=.19*(m.lean??0);
      upper.position.y-=.055*Math.abs(m.lean??0)+s*.06*(m.lean??0);
      hand.position.set(s*.285,eye-.78+.23*crouch+.12*slide+.11*run,.068-.145*swing);
      hand.rotation.set(-.35-.41*run,-s*1.3,0);
      const holding=!m.climbing && (s===(m.weaponHand??-1) ? m.weaponGrip : m.support);
      if(holding){
        root.worldToLocal(hand.position.copy(holding.wrist));
        // In sword space +Y points to the guard. Both thumbs (local s*X)
        // point that way while the palms turn inward from opposite sides.
        if(m.katana) hand.rotation.set(0,s*1.32,s*Math.PI/2,'YXZ');
        else hand.rotation.set(0,Math.PI,-s*Math.PI/2,'YXZ');
        // Bring the shoulder forward so the wrist stays on the moving grip.
        if(s>0 && !m.katana) upper.position.z+=.167*lookingDown;
        const reach=upper.position.distanceTo(hand.position);
        if(reach>.608) upper.position.lerp(hand.position,1-.608/reach);
        hand.quaternion.premultiply(holding.grip).premultiply(palm.copy(root.quaternion).invert());
      }
      // The bracing hand opens while the other hand keeps carrying the weapon.
      l.weight=clamp(l.weight+dt*(l.contact && (!m.weaponGrip || s!==(m.weaponHand??-1))?10:-6),0,1);
      if(l.weight) {
        const w=l.weight*l.weight*(3-2*l.weight);
        hand.position.lerp(l.target,w);
        palm.setFromEuler(turn.set(l.tilt,l.twist,Math.PI,'YXZ'));
        hand.quaternion.slerp(palm,w);
      }
      let grip=holding ? (holding.curl ?? 1)*(1-l.weight) : 0;
      if(m.climbing){
        // Alternate between even and odd rungs. Each hand stays fixed during support.
        const rung=.34, parity=s>0?0:1;
        const cycle=((m.groundY+1.62)/rung-parity)/2;
        const start=Math.floor(cycle), t=cycle-start;
        const progress=THREE.MathUtils.smoothstep(t,.28,.72);
        const lift=Math.sin(progress*Math.PI);
        const height=Math.min(6.12,(2*(start+progress)+parity)*rung);
        const wrist=height-m.groundY-.066;
        hand.position.set(s*.185,wrist,.261-.07*lift);
        hand.rotation.set(0,0,Math.PI);
        grip=(1-THREE.MathUtils.smoothstep(lift,0,.65))*THREE.MathUtils.smoothstep(wrist,.96,1.14);
      }
      l.wrapped.visible=!!(holding && m.katana && grip>.55);
      l.thumb.visible=!l.wrapped.visible;
      l.fingers.rotation.x=-1.52*grip;
      l.tips.rotation.x=-1.5*grip;
      poseArm(l);
    }
  }
  return {showMenu,update};
}
