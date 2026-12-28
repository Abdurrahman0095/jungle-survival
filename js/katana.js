import * as THREE from 'three';
import { attacks } from './combo.js';

// Wrist position, followed by blade pitch, yaw and roll in camera space.
// Centre guard. The curved tip sits just below the reticle, angled up and forward.
const ready=[0,-.265,-.47, -1.34,0,0];
const poses=[
  // Lift on the right, extend through the reticle, finish low on the left.
  [[.255,-.085,-.395, -.78,-.46,-.46],
   [.055,-.155,-.54, -1.30,.76,-.68],
   [-.165,-.242,-.44, -1.88,1.32,-.48]],
  // Pick up from the left and cut back across the same point.
  [[-.19,-.202,-.41, -1.65,1.27,-.32],
   [-.04,-.165,-.54, -1.365,.23,-.26],
   [.235,-.105,-.395, -.985,-.585,-.31]],
  // Raise both hands, then extend down the centre line.
  [[.058,.09,-.475, -.42,.37,-.36],
   [.024,-.15,-.565, -1.332,.69,-.64],
   [.024,-.305,-.435, -2.12,.61,-.58]]
];

export function createKatanaMotion(camera,blade){
  const first=new THREE.Object3D(), last=new THREE.Object3D(), origin=new THREE.Object3D();
  const tip=new THREE.Vector3(), base=new THREE.Vector3();
  const samples=10;
  const geometry=new THREE.BufferGeometry();
  const xyz=new THREE.BufferAttribute(new Float32Array(samples*6),3);
  const colors=[], indices=[];
  for(let i=0;i<samples;i++){
    const fade=(1-i/(samples-1))**2;
    colors.push(.02*fade,.14*fade,.18*fade,.33*fade,.88*fade,fade);
    const j=i*2;
    if(i>0) indices.push(j-2,j-1,j,j,j-1,j+1);
  }
  geometry.setAttribute('position',xyz);
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const material=new THREE.MeshBasicMaterial({transparent:true,vertexColors:true,
    depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const ribbon=new THREE.Mesh(geometry,material);
  ribbon.visible=false;
  ribbon.frustumCulled=false;
  camera.add(ribbon);

  function setPose(obj,p){
    obj.position.set(p[0],p[1],p[2]);
    obj.rotation.set(p[3],p[4],p[5],'YXZ');
    return obj;
  }
  function between(obj,a,b,t){
    obj.position.lerpVectors(a.position,b.position,t);
    obj.quaternion.slerpQuaternions(a.quaternion,b.quaternion,t);
  }
  function sample(obj,index,t){
    const {impact,duration}=attacks[index];
    const [wind,contact,end]=poses[index];
    const prep=impact-(index===2 ? .121 : .09);
    const follow=impact+(index===2 ? .118 : .095);
    if(t<prep){
      between(obj,origin,setPose(last,wind),THREE.MathUtils.smoothstep(t,0,prep));
    }else if(t<impact){
      between(obj,setPose(first,wind),setPose(last,contact),1-Math.cos((t-prep)/(impact-prep)*Math.PI/2));
    }else if(t<follow){
      between(obj,setPose(first,contact),setPose(last,end),Math.sin((t-impact)/(follow-impact)*Math.PI/2));
    }else{
      between(obj,setPose(first,end),setPose(last,ready),THREE.MathUtils.smoothstep(t,follow+.025,duration));
    }
  }

  let previous=-1;
  const trailPose=new THREE.Object3D();
  setPose(blade,ready);
  return (combo,sway,bob)=>{
    const {stage,time}=combo;
    ribbon.visible=false;
    if(stage!==previous && stage>=0){
      origin.position.copy(blade.position);
      origin.quaternion.copy(blade.quaternion);
    }
    previous=stage;
    if(stage<0){
      setPose(blade,ready);
      blade.position.x+=sway;
      blade.position.y+=bob;
      return;
    }
    sample(blade,stage,time);
    const offset=time-attacks[stage].impact;
    if(offset<-.09 || offset>.18) return;
    ribbon.visible=blade.visible;
    material.opacity=.56*THREE.MathUtils.smoothstep(offset,-.09,-.03)*
      (1-THREE.MathUtils.smoothstep(offset,.085,.18));
    // Resample the same arc in seconds so the trail length is independent of FPS.
    for(let i=0;i<samples;i++){
      sample(trailPose,stage,Math.max(0,time-i*.009));
      base.set(0,.26,-.029).applyQuaternion(trailPose.quaternion).add(trailPose.position);
      tip.set(0,.90,-.008).applyQuaternion(trailPose.quaternion).add(trailPose.position);
      xyz.setXYZ(i*2,base.x,base.y,base.z);
      xyz.setXYZ(i*2+1,tip.x,tip.y,tip.z);
    }
    xyz.needsUpdate=true;
  };
}
