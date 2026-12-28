import * as THREE from 'three';
import {fits,clearSight} from './sight.js';

export function createLoot(scene,arena,nav,run,sound){
  const root=new THREE.Group();
  root.name='Ресурсы для поиска';
  scene.add(root);
  const gold=new THREE.MeshStandardMaterial({color:0xffcb37,metalness:.65,roughness:.35,emissive:0x493300});
  const steel=new THREE.MeshStandardMaterial({color:0x8db7bd,metalness:.65,roughness:.55});
  const coin=new THREE.CylinderGeometry(.17,.17,.055,12);
  coin.rotateX(Math.PI/2);
  const scrap=new THREE.BoxGeometry(.12,.12,.32);
  const ring=new THREE.RingGeometry(.24,.29,24);
  ring.rotateX(-Math.PI/2);
  const items=Array.from({length:40},(_,i)=>{
    const type=i%2?'scrap':'coins',color=i%2?0x55efef:0xffce33;
    const node=new THREE.Group();
    const token=new THREE.Group();
    if(type==='coins'){
      const disc=new THREE.Mesh(coin,gold);
      token.add(disc);
      const stamp=new THREE.Mesh(new THREE.BoxGeometry(.035,.2,.06),steel);
      token.add(stamp);
    }else for(let j=0;j<3;j++){
      const piece=new THREE.Mesh(scrap,steel);
      piece.rotation.set(.3*j,.9*j,.25*j);
      piece.position.set((j-1)*.07,j*.05,0);
      token.add(piece);
    }
    node.add(token);
    const halo=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
    halo.position.y=.025;node.add(halo);
    node.visible=false;root.add(node);
    return {node,token,type,amount:type==='coins'?5:4};
  });
  let time=0,notice='',noticeLeft=0;
  const point=new THREE.Vector3();
  function clear(){for(const item of items)item.node.visible=false;notice='';noticeLeft=0;}
  function scatter(wave,player){
    clear();
    const count=Math.min(20,12+Math.floor(wave/3))*2;
    // Cover the whole jungle in shuffled sectors, independently of the trail.
    // All candidate positions lie north of the base boundary.
    const sectors=Array.from({length:24},(_,i)=>i);
    for(let i=sectors.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [sectors[i],sectors[j]]=[sectors[j],sectors[i]];
    }
    for(let i=0;i<count;i++){
      const sector=sectors[i%sectors.length];
      for(let attempt=0;attempt<240;attempt++){
        // If a sector is obstructed, search the full jungle without a trail fallback.
        const x=-65+130*(attempt<180?(sector%6+Math.random())/6:Math.random());
        const z=-155+132*(attempt<180?(Math.floor(sector/6)+Math.random())/4:Math.random());
        const y=arena.floorAt(x,z);
        if(player && Math.hypot(x-player.x,z-player.z)<4)continue;
        if(y<-.4 || !nav.free(x,z) || !fits(arena,x,y,z,.55)) continue;
        if(items.some(it=>it.node.visible && Math.hypot(it.node.position.x-x,it.node.position.z-z)<1.5))continue;
        if([[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([dx,dz])=>Math.abs(arena.floorAt(x+dx,z+dz)-y)>.3))continue;
        items[i].node.position.set(x,y,z);
        items[i].node.visible=true;
        break;
      }
    }
  }
  function update(dt,player){
    time+=dt;noticeLeft=Math.max(0,noticeLeft-dt);
    if(!noticeLeft)notice='';
    for(const [i,item] of items.entries()){
      if(!item.node.visible)continue;
      item.token.position.y=.4+.065*Math.sin(time*2+i);
      item.token.rotation.y=time*1.3+i;
      point.copy(item.node.position);point.y+=.4;
      if(!run.hp || Math.hypot(player.x-point.x,player.z-point.z)>1.05 ||
        Math.abs(player.y-point.y)>1.75 || !clearSight(player,point,arena))continue;
      run[item.type]+=item.amount;
      item.node.visible=false;
      notice='+'+item.amount+(item.type==='coins'?' монет':' лома');noticeLeft=2;
      sound.effect('pickup',point);
    }
  }
  return {scatter,update,clear,items,get count(){return items.filter(i=>i.node.visible).length;},
    get notice(){return notice;}};
}
