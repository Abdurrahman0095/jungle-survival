import * as THREE from 'three';
import {trailX} from './terrain.js';
import {stats,enemyType} from './squad.js';
import {createRun,waveSize} from './waves.js';
import {createNavigation} from './navigation.js';
import {clearSight,fits,firstObstruction} from './sight.js';
import {createModels} from './combatModels.js';
import {createField} from './field.js';
import {shieldIntersection} from './shield.js';
import {createLoot} from './loot.js';
import {createBasePatrol} from './basePatrol.js';
import {createEnemyCover} from './enemyCover.js';

const gate=new THREE.Vector3(6.6,1.45,-22);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createBattle(scene,camera,arena,sound){
  const run=createRun(), player=camera.position;
  const nav=createNavigation(arena.solids,arena.floorAt);
  // A second goal field keeps the main force heading across the bridge even
  // when the player explores the far bank. These limits affect AI routes only.
  const banks=[-1,1].map(side=>({minX:side<0?-68:1.75,maxX:side<0?-1.75:68,
    minY:-10,maxY:50,minZ:-81,maxZ:-63}));
  const assault=createNavigation([...arena.solids,...banks],arena.floorAt);
  assault.setGoal(0,-3.45);
  const patrol=createBasePatrol(arena.solids,arena.floorAt);
  const cover=createEnemyCover(arena,nav,patrol);
  const tower={aim:new THREE.Vector3()};
  const models=createModels(scene,camera), field=createField(scene);
  const bots=[],guns=[],bodies=[],owners=new Map();
  const shield={hp:0,aim:gate};
  const user={aim:player};
  const loot=createLoot(scene,arena,nav,run,sound);
  const from=new THREE.Vector3(), muzzle=new THREE.Vector3(),shotEnd=new THREE.Vector3();
  const pending=[];
  const orbitPoint={x:0,z:0};
  const orbit={
    target:null,side:1,free:nav.free,
    next(x,z){
      const dx=x-this.target.aim.x,dz=z-this.target.aim.z;
      const d=Math.max(.01,Math.hypot(dx,dz)),radial=(1.4-d)*.45;
      orbitPoint.x=x-this.side*dz/d*.55+dx/d*radial;
      orbitPoint.z=z+this.side*dx/d*.55+dz/d*radial;
      return orbitPoint;
    }
  };
  let elapsed=0,serial=0,placeOK=false,hitTime=0;
  function reset(){
    for(const unit of [...bots,...guns]) scene.remove(unit.root);
    bots.length=guns.length=bodies.length=0;
    pending.length=0;
    cover.reset();
    owners.clear();
    models.reset();
    models.preview.visible=placeOK=false;
    elapsed=serial=shield.hp=hitTime=0;
    field.update(0,0);
    sound.field(false,gate);
    run.reset();
    loot.clear();
    arena.setDestroyed(false);
  }
  reset();

  function deploy(friendly,x,z){
    const kind=friendly?'turret':enemyType(run.wave,waveSize(run.wave)-run.remaining);
    const u=models.acquire(kind), profile=stats(kind,run.wave);
    const hp=friendly?300:profile.hp;
    Object.assign(u,{profile,hp,max:hp,id:serial++,flash:0,charge:0,target:null,foot:-1,barrel:0,
      phase:0,pace:0,swing:0,heading:0,
      patrolIndex:undefined,patrolUntil:undefined,
      orbitSide:serial%2?1:-1,
      cover:null,nextCoverAt:elapsed+1+serial%3,
      delay:friendly?0:1.3+(serial%5)*.24});
    u.position.set(x,arena.floorAt(x,z),z);
    u.model.rotation.y=friendly?camera.rotation.y+Math.PI:0;
    u.aim.copy(u.position);
    u.aim.y+=friendly?1.15:1.32*profile.scale;
    u.draw(elapsed);
    if(friendly) guns.push(u);
    else{
      bots.push(u);
      for(const mesh of u.meshes){
        owners.set(mesh,u);
        bodies.push(mesh);
      }
      run.remaining--;
    }
  }

  function spawn(){
    // All waves and reinforcements start near the summit, even if the player leaves base.
    for(let i=0;i<120;i++){
      const z=-152+Math.random()*14;
      const x=trailX(z)+(Math.random()-.5)*(i<50?13:52);
      const p={x,z};
      if(dist(player,p)<12 || !assault.free(x,z)) continue;
      const y=arena.floorAt(x,z);
      if(!fits(arena,x,y,z,1.05) || bots.some(b=>dist(p,b.position)<2.35) ||
         guns.some(g=>dist(p,g.position)<2)) continue;
      deploy(false,x,z);
      return true;
    }
    return false;
  }

  function damage(unit,amount){
    if(unit.friendly) amount*=.5;
    unit.hp=Math.max(0,unit.hp-amount);
    unit.flash=.105;
    sound.effect(unit.friendly?'turretHit':'robotHit',unit.aim);
    if(unit.hp) return;
    sound.effect(unit.friendly?'turretDown':'robotDown',unit.aim);
    scene.remove(unit.root);
    if(unit.friendly) guns.splice(guns.indexOf(unit),1);
    else{
      bots.splice(bots.indexOf(unit),1);
      for(const mesh of unit.meshes){
        owners.delete(mesh);
        bodies.splice(bodies.indexOf(mesh),1);
      }
      run.kill(unit.kind);
    }
  }
  function hit(mesh,amount){
    const bot=owners.get(mesh);
    if(bot){damage(bot,amount); hitTime=.13;}
  }

  function resolveHit(target,amount,origin,end,friendly=false,id){
    if(target!==shield && !friendly && shield.hp){
      const intercept=shieldIntersection(origin,end);
      if(intercept){resolveHit(shield,amount,origin,intercept);return;}
    }
    if(target===shield){
      if(!shield.hp)return;
      shield.hp=Math.max(0,shield.hp-amount);
      sound.effect(shield.hp?'shieldHit':'shieldDown',end);
      return;
    }
    if(target===user){
      if(!run.hp || Math.hypot(player.x-end.x,player.z-end.z)>.42 ||
         end.y>player.y+.14 || end.y<player.y-1.6)return;
      shotEnd.copy(player);shotEnd.y-=.3;
      if(!clearSight(origin,shotEnd,arena) ||
         (shield.hp && shieldIntersection(origin,shotEnd)))return;
      run.hurt(amount);
    }else if(target===tower){
      if(run.towerHp)run.damageTower(amount);
    }else if(target.hp>0 && target.id===id && target.root.parent){
      const radius=target.friendly?.55:.5*target.profile.scale;
      if(Math.hypot(target.aim.x-end.x,target.aim.z-end.z)>radius ||
         Math.abs(target.aim.y-end.y)>target.profile.scale)return;
      if(!clearSight(origin,target.aim,arena))return;
      if(!friendly && shield.hp && shieldIntersection(origin,target.aim))return;
      damage(target,amount);
    }
  }
  function queueHit(target,amount,origin,end,duration,friendly=false){
    pending.push({target,amount,origin:origin.clone(),end:new THREE.Vector3().copy(end),
      remaining:duration,friendly,id:target.id});
  }
  function advanceShots(dt){
    for(let i=pending.length-1;i>=0;i--){
      const shot=pending[i];
      shot.remaining-=Math.max(0,Math.min(dt,.1));
      if(shot.remaining>1e-8)continue;
      pending.splice(i,1);
      resolveHit(shot.target,shot.amount,shot.origin,shot.end,shot.friendly,shot.id);
    }
  }

  function move(bot,dt,path,speed){
    const p=bot.position;
    const goal=path.next(p.x,p.z);
    const d=dist(goal,p);
    if(d<.001) return;
    let dx=(goal.x-p.x)/d,dz=(goal.z-p.z)/d;
    for(const other of bots){
      if(other===bot) continue;
      const range=dist(p,other.position);
      if(range>0 && range<1.38){
        const force=(1.38-range)/range;
        dx+=(p.x-other.position.x)*force;
        dz+=(p.z-other.position.z)*force;
      }
    }
    const step=Math.min(d,dt*speed);
    const scale=step/Math.max(1,Math.hypot(dx,dz));
    let x=p.x+dx*scale,z=p.z+dz*scale;
    if(!path.free(x,z) || !assault.free(x,z)){
      x=p.x+(goal.x-p.x)*step/d;
      z=p.z+(goal.z-p.z)*step/d;
    }
    if(!assault.free(x,z)) return;
    if(shield.hp && (p.z+22)*(z+22)<=0) return;
    const travelled=Math.hypot(x-p.x,z-p.z);
    bot.phase+=travelled*4.85;
    if(travelled>0){bot.pace=1;bot.heading=Math.atan2(x-p.x,z-p.z);}
    p.set(x,arena.floorAt(x,z),z);
    bot.aim.copy(p); bot.aim.y+=1.32*bot.profile.scale;
    return travelled;
  }

  function choose(bot){
    const a=bot.aim, range=bot.profile.range;
    const visible=obj=>a.distanceTo(obj.aim)<=range &&
      clearSight(a,obj.aim,arena);
    const canHitPlayer=run.hp && visible(user);
    if(canHitPlayer) return user;
    // A swordsman gives chase while the nearby player is outside sword reach.
    if(bot.kind==='blade' && run.hp && dist(bot.position,player)<12 &&
       Math.abs(player.y-a.y)<2 && clearSight(a,player,arena) &&
       !(shield.hp && shieldIntersection(a,player))) return null;
    if(shield.hp && a.z<-22 && a.distanceTo(gate)<Math.min(12,range) &&
       clearSight(a,gate,arena) && !canHitPlayer) return shield;
    // Stop just short of the near face so the tower doesn't occlude itself.
    tower.aim.set(THREE.MathUtils.clamp(a.x,-2.69,2.69),1.45,
                  THREE.MathUtils.clamp(a.z,-2.09,2.09));
    const canHitTower=a.z>-21.4 && visible(tower);
    if(canHitTower) return tower;
    return guns.find(visible) ?? null;
  }

  function attack(bot,dt){
    let target=choose(bot);
    const p=bot.position, melee=bot.kind==='blade';
    const pursue=target===user || (!target && run.hp && melee && dist(p,player)<17 &&
      Math.abs(player.y-bot.aim.y)<2 && !(shield.hp && (player.z+22)*(p.z+22)<=0) &&
      clearSight(bot.aim,player,arena));
    bot.pace*=Math.exp(-14*dt);
    bot.delay=Math.max(0,bot.delay-dt);
    bot.swing=Math.max(0,bot.swing-dt);
    const inBase=p.z> -20.8 && p.z<21 && Math.abs(p.x)<21;
    const coverMove=inBase?cover.step(bot,elapsed,player,target===user,run.hp>0):null;
    const approach=!target || dist(p,target.aim)>(melee?1.55:target===shield?2:6+(bot.id%4));
    if(inBase || (!(target && !bot.delay) && approach)){
      let path=pursue && (p.z> -61 || p.z< -83)?nav:assault;
      let speed=!target && !pursue && p.z< -34 ?
        (melee?9.5:bot.kind==='tank'?6.6:8):bot.profile.speed;
      if(inBase){
        const chase=pursue && dist(p,player)>(melee?1.55:9);
        path=chase?nav:patrol.route(bot,elapsed);
        if(melee && target && dist(p,target.aim)<1.65){
          orbit.target=target;orbit.side=bot.orbitSide;
          path=orbit;
        }
        speed*=target?(melee?.5:.72):1;
        if(coverMove){path=coverMove.path;speed=coverMove.hold?0:bot.profile.speed*.85;}
      }
      const steps=Math.max(1,Math.ceil(dt*speed/.24));
      let travelled=0;
      for(let i=0;i<steps;i++)travelled+=move(bot,dt/steps,path,speed)||0;
      if(path===orbit && travelled<.001)bot.orbitSide*=-1;
      // Recheck range and visibility from the actual shooting position.
      target=choose(bot);
    }
    if(target!==bot.target){
      bot.charge=0;
      bot.target=target;
    }
    // Acquire on one frame, then require a full half-second of uninterrupted sight.
    if(coverMove && !coverMove.fire)bot.charge=0;
    if(target && !bot.delay && (!coverMove || coverMove.fire)){
      if(!bot.charge){bot.charge=1e-8;sound.effect('charge',bot.aim);}
      else bot.charge+=dt;
      if(bot.charge>=.5){
        const amount=bot.profile.damage;
        if(!melee){
          bot.model.rotation.y=Math.atan2(target.aim.x-p.x,target.aim.z-p.z);
          bot.muzzle(muzzle);
          bot.barrel=1-bot.barrel;
        }
        const origin=melee?bot.aim:muzzle;
        shotEnd.copy(target.aim);
        if(target===user){
          shotEnd.y-=.3;
          const chestSide=bot.barrel?-.16:.16;
          shotEnd.x+=Math.cos(camera.rotation.y)*chestSide;
          shotEnd.z-=Math.sin(camera.rotation.y)*chestSide;
        }
        const blocked=melee?null:firstObstruction(origin,shotEnd,arena);
        const intercept=shield.hp ? shieldIntersection(origin,blocked??shotEnd) : null;
        let duration=0;
        if(melee){bot.swing=.38;sound.effect('slash',bot.aim);}
        else{
          duration=models.fire(muzzle,intercept??blocked??shotEnd,false);
          sound.effect(bot.kind==='boss'?'bossShot':'enemyShot',bot.aim);
        }
        if(intercept || (target===shield && !blocked)){
          if(melee)resolveHit(shield,amount,origin,intercept??gate);
          else queueHit(shield,amount,origin,intercept??gate,duration);
        }
        else if(!blocked){
          if(melee)resolveHit(target,amount,origin,shotEnd,false,target.id);
          else queueHit(target,amount,origin,shotEnd,duration);
        }
        bot.delay=bot.profile.delay+Math.random()*.32;
        bot.charge=0;
      }
    }
    bot.model.rotation.y=target?Math.atan2(target.aim.x-p.x,target.aim.z-p.z):bot.heading;
    const foot=Math.floor(bot.phase/Math.PI);
    if(foot!==bot.foot && bot.pace>.3){
      sound.effect(bot.kind==='tank'?'tracks':'robotStep',bot.aim);
      bot.foot=foot;
    }
    bot.flash=Math.max(0,bot.flash-dt);
    bot.draw(elapsed);
  }

  function defend(gun,dt){
    gun.delay=Math.max(0,gun.delay-dt);
    gun.flash=Math.max(0,gun.flash-dt);
    let enemy,range=29;
    for(const bot of bots){
      const d=gun.aim.distanceTo(bot.aim);
      if(d<range && clearSight(gun.aim,bot.aim,arena)){enemy=bot;range=d;}
    }
    if(enemy){
      const t=enemy.aim;
      gun.model.rotation.y=Math.atan2(t.x-gun.aim.x,t.z-gun.aim.z);
      if(!gun.delay){
        gun.muzzle(muzzle);
        const blocked=firstObstruction(muzzle,t,arena);
        const duration=models.fire(muzzle,blocked??t,true);
        sound.effect('turretShot',gun.aim);
        if(!blocked)queueHit(enemy,1,muzzle,t,duration,true);
        gun.delay=.2;
      }
    }
    gun.draw(elapsed);
  }

  function preview(){
    models.preview.visible=run.stock>0 && run.hp>0 && run.towerHp>0;
    if(!models.preview.visible) return false;
    const p=models.preview.position;
    const x=player.x-2.6*Math.sin(camera.rotation.y),z=player.z-2.6*Math.cos(camera.rotation.y);
    const y=arena.floorAt(x,z);
    p.set(x,y,z);
    models.preview.rotation.y=camera.rotation.y+Math.PI;
    from.set(x,y+.8,z);
    const ok=y>-.55 && Math.abs(player.y-y)<2.05 && nav.free(x,z) &&
      fits(arena,x,y,z,.82) && clearSight(player,from,arena) &&
      dist(p,gate)>2 && !guns.some(g=>dist(g.position,p)<1.7) &&
      !bots.some(b=>dist(b.position,p)<1.6) &&
      [[.6,0],[-.6,0],[0,.6],[0,-.6]].every(([dx,dz])=>Math.abs(arena.floorAt(x+dx,z+dz)-y)<.18);
    models.ghost.color.setHex(ok?0x44fff5:0xff3820);
    return ok;
  }
  function place(){
    if(!run.hp || !preview()) return;
    const {x,z}=models.preview.position;
    deploy(true,x,z);
    sound.effect('deploy',guns[guns.length-1].aim);
    run.stock--;
    placeOK=preview();
  }
  function buy(key){
    if(!run.buy(key,guns.length,shield.hp>0)) return false;
    if(key==='shield'){shield.hp=180;field.update(shield.hp,0);sound.effect('shieldOn',gate);}
    if(key==='towerRepair')sound.effect('repair',tower.aim);
    return true;
  }
  function update(dt,onRespawn){
    if(!run.towerHp) return;
    elapsed+=dt;
    hitTime=Math.max(0,hitTime-dt);
    models.update(dt);
    const wasDown=run.respawn>0;
    const wasRest=run.rest>0;
    run.tick(dt,bots.length);
    advanceShots(dt);
    if(!run.towerHp){arena.setDestroyed(true);return;}
    if(wasDown && run.hp) onRespawn?.();
    nav.setGoal(player.x,player.z);
    if(!wasRest && run.rest>0) loot.scatter(run.wave,player);
    loot.update(dt,player);
    while(run.remaining && bots.length<48 && spawn()) {}
    for(const gun of guns) defend(gun,dt);
    cover.prune(bots);
    for(const bot of bots){
      attack(bot,dt);
      if(!run.towerHp){arena.setDestroyed(true);break;}
    }
    field.update(shield.hp,dt);
    sound.field(shield.hp>0,gate);
    placeOK=preview();
  }
  return {run,reset,update,hit,buy,place,bodies,bots,guns,shield,loot,
    get placeOK(){return placeOK;},get hitTime(){return hitTime;}};
}
