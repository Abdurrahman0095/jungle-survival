import {clearSight,fits} from './sight.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createEnemyCover(arena,nav,patrol){
  const boxes=arena.solids.filter(s=>s.minY<.3 && s.maxY>.9 &&
    (s.coverType || (s.maxX-s.minX>1 && s.maxX-s.minX<2.6 && s.maxZ-s.minZ>1 && s.maxZ-s.minZ<2.6)) &&
    s.minZ> -21 && s.maxZ<21 && s.minX> -21 && s.maxX<21);
  const claims=new Map();
  function release(bot,time){
    if(bot.cover)claims.delete(bot.cover.key);
    bot.cover=null;bot.nextCoverAt=time+2.5;
  }
  function plan(bot,player){
    let best=null,cost=Infinity;
    for(let i=0;i<boxes.length;i++){
      const box=boxes[i],cx=(box.minX+box.maxX)/2,cz=(box.minZ+box.maxZ)/2;
      if(box.maxY<bot.aim.y+.05)continue;
      const width=box.maxX-box.minX,depth=box.maxZ-box.minZ;
      const axis=width>depth*2?'z':depth>width*2?'x':Math.abs(player.x-cx)>Math.abs(player.z-cz)?'x':'z';
      const sign=Math.sign(axis==='x'?player.x-cx:player.z-cz)||1;
      const key=i+axis+sign;
      if(claims.has(key))continue;
      const hide={x:cx,z:cz};
      hide[axis]=(axis==='x'?(sign>0?box.minX:box.maxX):(sign>0?box.minZ:box.maxZ))-sign*1.25;
      Object.assign(hide,patrol.snapPoint(hide.x,hide.z));
      hide.y=arena.floorAt(hide.x,hide.z)+1.32*bot.profile.scale;
      const head={...hide,y:hide.y+.53*bot.profile.scale};
      if(distance(hide,bot.position)>12 || !patrol.free(hide.x,hide.z) || !nav.free(hide.x,hide.z) ||
         !fits(arena,hide.x,hide.y-1.32*bot.profile.scale,hide.z,.55) ||
         clearSight(hide,player,arena) || clearSight(head,player,arena))continue;
      if([...claims.values()].some(owner=>owner.cover && distance(owner.cover.hide,hide)<1.6))continue;
      const other=axis==='x'?'z':'x';
      for(const side of [bot.id%2?1:-1,bot.id%2?-1:1]){
        const peek={...hide};
        peek[other]=(other==='x'?(side>0?box.maxX:box.minX):(side>0?box.maxZ:box.minZ))+side*1.4;
        Object.assign(peek,patrol.snapPoint(peek.x,peek.z));
        if(Math.abs(peek.x)>20 || Math.abs(peek.z)>20 ||
           !patrol.free(peek.x,peek.z) || !nav.free(peek.x,peek.z) || !fits(arena,peek.x,peek.y-1.32*bot.profile.scale,peek.z,.55) ||
           distance(peek,player)>bot.profile.range-.5 || !clearSight(peek,player,arena))continue;
        const score=distance(bot.position,hide)+distance(hide,peek)*.35;
        if(score<cost){cost=score;best={key,hide,peek};}
      }
    }
    return best;
  }
  function step(bot,time,player,visible,alive=true){
    if(bot.kind==='blade' || bot.kind==='boss')return null;
    let state=bot.cover;
    if(state && (!alive || time>state.expires || distance(player,state.player)>6 || distance(bot.position,player)<3)){
      release(bot,time);state=null;
    }
    if(!state){
      if(!alive || !visible || time<(bot.nextCoverAt??0) || distance(bot.position,player)<4)return null;
      const spot=plan(bot,player);
      if(!spot){bot.nextCoverAt=time+2;return null;}
      state=bot.cover={...spot,phase:'toHide',until:time,expires:time+18,player:{x:player.x,z:player.z}};
      claims.set(state.key,bot);
    }
    const head={x:bot.aim.x,y:bot.position.y+1.85*bot.profile.scale,z:bot.aim.z};
    if(state.phase==='toHide' && distance(bot.position,state.hide)<1 &&
       !clearSight(bot.aim,player,arena) && !clearSight(head,player,arena)){
      state.phase='hide';state.until=time+.9+.1*(bot.id%3);
    }else if(state.phase==='hide' && time>=state.until){
      state.phase='toPeek';
    }else if(state.phase==='toPeek' && distance(bot.position,state.peek)<1 && clearSight(bot.aim,player,arena)){
      state.phase='peek';state.until=time+2.2+.15*(bot.id%3);
    }else if(state.phase==='peek' && time>=state.until){
      state.phase='toHide';
    }
    const hold=state.phase==='hide' || state.phase==='peek';
    const destination=state.phase==='toPeek' || state.phase==='peek'?state.peek:state.hide;
    return {path:patrol.pathTo(destination.x,destination.z),hold,fire:state.phase!=='hide'};
  }
  return {step,release,reset(){claims.clear();},
    prune(bots){const live=new Set(bots);for(const [key,owner]of claims)if(!live.has(owner))claims.delete(key);}};
}
