import {createNavigation} from './navigation.js';

// Shared, small path fields cover both sides of the tower and the outer base.
const goals=[[-8,-15],[8,-15],[15,-4],[15,11],[4,17],[-8,16],[-16,4],[-14,-9]];
export function createBasePatrol(solids,floorAt){
  // Match the global grid's cell centres so both path checks agree at obstacles.
  const bounds={minX:-21.15,maxX:21.1,minZ:-21.45,maxZ:21.45};
  const base=createNavigation(solids,floorAt,bounds),cache=new Map();
  const paths=goals.map(([x,z])=>{
    const path=base.fork();
    path.setGoal(x,z);
    return path;
  });
  function route(bot,time){
    let index=bot.patrolIndex??bot.id%paths.length;
    const path=paths[index],p=bot.position,next=path.next(p.x,p.z);
    const [x,z]=goals[index];
    if(Math.hypot(p.x-x,p.z-z)<1.5 || Math.hypot(next.x-p.x,next.z-p.z)<.1 ||
       time>(bot.patrolUntil??Infinity)){
      index=(index+(bot.id%2?1:paths.length-1))%paths.length;
      bot.patrolUntil=time+35;
    }
    if(bot.patrolUntil===undefined)bot.patrolUntil=time+35;
    bot.patrolIndex=index;
    return paths[index];
  }
  function pathTo(x,z){
    const key=Math.floor((x-bounds.minX)/.65)+','+Math.floor((z-bounds.minZ)/.65);
    if(cache.has(key))return cache.get(key);
    const path=base.fork();
    path.setGoal(x,z);cache.set(key,path);
    if(cache.size>24)cache.delete(cache.keys().next().value);
    return path;
  }
  function snapPoint(x,z){
    return {x:bounds.minX+(Math.floor((x-bounds.minX)/.65)+.5)*.65,
      z:bounds.minZ+(Math.floor((z-bounds.minZ)/.65)+.5)*.65};
  }
  return {route,pathTo,snapPoint,free:paths[0].free};
}
