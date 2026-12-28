import * as THREE from 'three';
import {part} from './robotParts.js';
import {buildEnemy,buildTurret,buildHead,buildLeg} from './sentry.js';

import {buildSword,buildTracks} from './variants.js';
import {stats} from './squad.js';
import {createEnemyShots} from './enemyShots.js';

export function createModels(scene,camera){
  const prototypes={},legsByType={};
  for(const kind of ['gunner','blade','tank','boss']){
    prototypes[kind]=part(buildEnemy,kind);
    if(kind!=='tank') legsByType[kind]=part(buildLeg,kind);
  }
  const tracks=part(buildTracks), katana=part(buildSword);
  const base=part(buildTurret), head=part(buildHead);
  const plane=new THREE.PlaneGeometry(1,1);
  const dark=new THREE.MeshBasicMaterial({color:0x101b22});
  const shots=createEnemyShots(scene);

  // Reuse a bounded pool of models. Only the armour varies in brightness per robot.
  const pool=[];
  function acquire(kind){
    const friendly=kind==='turret';
    const cached=pool.find(o=>!o.root.parent && o.kind===kind);
    if(cached){
      scene.add(cached.root);
      return cached;
    }
    const root=new THREE.Group(), model=(friendly?head:prototypes[kind]).clone();
    if(friendly) root.add(base.clone());
    root.add(model);
    const meshes=model.children.slice();
    const armour=meshes.find(m=>m.material.emissive);
    armour.material=armour.material.clone();
    const legs=[];
    let sword,drive;
    root.scale.setScalar(stats(kind,1).scale);
    if(kind==='tank'){
      drive=tracks.clone();
      root.add(drive);
      meshes.push(...drive.children);
    }
    if(kind==='blade'){
      sword=katana.clone();
      sword.position.set(.54,1.02,.46);
      model.add(sword);
    }
    if(legsByType[kind]) for(const side of [-1,1]){
      const limb=legsByType[kind].clone();
      limb.position.set(.196*side,.61,0);
      legs.push(limb);
      meshes.push(...limb.children);
      model.add(limb);
    }
    const hpBar=new THREE.Mesh(plane,dark);
    hpBar.scale.set(1.05,.085,1);
    hpBar.position.y=friendly?1.64:2.22;
    const fill=new THREE.Mesh(plane,new THREE.MeshBasicMaterial());
    hpBar.add(fill);
    root.add(hpBar);
    scene.add(root);
    const unit={kind,root,model,meshes,position:root.position,friendly,aim:new THREE.Vector3(),
      muzzle(out){
        model.updateWorldMatrix(true,false);
        return model.localToWorld(out.set(friendly?0:(this.barrel?-.54:.54),friendly?1.15:1.02,friendly?1.06:.79));
      },
      draw(time){
        const {charge,flash,hp,max}=this;
        if(drive) drive.rotation.y=this.heading;
        if(legs.length){
          const stride=Math.sin(this.phase)*this.pace;
          model.position.y=.014*Math.sin(time*3+this.id)+.025*Math.abs(stride);
          legs[0].rotation.x=.51*stride;
          legs[1].rotation.x=-.51*stride;
        }
        if(sword){
          // Reach the target on the damage frame, then recover to guard.
          const wind=THREE.MathUtils.smoothstep(charge,0,.32);
          const cut=THREE.MathUtils.smoothstep(charge,.32,.5);
          const recover=THREE.MathUtils.smoothstep(this.swing,0,.38);
          const raised=wind*(1-cut);
          sword.rotation.set(.44-raised+1.06*(cut+recover),
            -.42,-.55-.42*raised+.79*(cut+recover),'YXZ');
        }
        armour.material.emissive.setHex(flash>0?0xffffff:charge>0?0xff6804:0);
        armour.material.emissiveIntensity=flash>0?.95:.65+charge*2;
        const ratio=hp/max;
        fill.material.color.setHex(friendly?0x54fbe8:charge?0xffed58:kind==='boss'?0xffb52c:0xff5539);
        fill.scale.set(.96*ratio,.64,1);
        fill.position.set(-.48*(1-ratio),0,.005);
        hpBar.quaternion.copy(camera.quaternion);
        root.updateMatrixWorld(true);
      }};
    pool.push(unit);
    return unit;
  }
  // The translucent preview uses the same footprint and models as the installed turret.
  const preview=base.clone();
  preview.add(head.clone());
  const ghost=new THREE.MeshBasicMaterial({transparent:true,opacity:.46,depthWrite:false});
  preview.traverse(m=>{if(m.isMesh) {m.material=ghost;m.castShadow=false;}});
  preview.visible=false;
  scene.add(preview);
  return {acquire,fire:shots.fire,update:shots.update,reset:shots.reset,preview,ghost};
}
