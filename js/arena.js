import * as THREE from 'three';
import {buildValley} from './valley.js';
import {buildCrossing} from './crossing.js';
import {floorAt} from './terrain.js';
import {createCascade} from './cascade.js';
import {createRiver} from './river.js';
import { createGeometry } from './geometry.js';
import { buildOutpost } from './outpost.js';
import { addProps } from './props.js';
import { tower } from './tower.js';
import { jungle } from './flora.js';
import {createInscription} from './inscription.js';
import {buildCoverProps} from './coverProps.js';

export function createArena(scene) {
  let seed=1851;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const g=createGeometry(scene);
  const {palm,fern,grass}=jungle(g,random);
  const structure=new THREE.Group();
  const towerGeometry=createGeometry(structure);
  tower(towerGeometry);
  towerGeometry.finish();
  g.solids.push(...towerGeometry.solids);
  scene.add(structure);
  const wreck=new THREE.Group(), ruins=createGeometry(wreck);
  for(let i=0;i<24;i++){
    const a=2.4*i,r=Math.sqrt(i)*.45;
    ruins.box(Math.sin(a)*r,.25+(24-i)*.024,Math.cos(a)*r,
      1.65,.44,.74,[0x19262a,0x405450,0x943411][i%3],.38*i,a,.25*Math.sin(i));
  }
  ruins.finish();
  wreck.visible=false;
  scene.add(wreck);
  buildOutpost(g.box,g.sign,g.solid);
  addProps(g);
  buildCrossing(g);

  // Branching dirt trails through dense patches of vegetation.
  const path=(x,z)=>Math.min(Math.abs(x+4+1.4*Math.sin(z*.34)), Math.abs(z-6+.9*Math.sin(x*.51)),
    Math.abs(x-5-.8*Math.cos(z*.45)), Math.abs(z+5+.8*Math.sin(x*.55)));
  const ground=(x,z)=>[x,-.01,z];
  const shades=[0x527436,0x657d33,0x789040,0x899143,0x939345];
  const sand=[0xbc905b,0xc79962,0xc29560,0xd1a66b,0xc69a63];
  for(let x=-25;x<25;x+=.8) for(let z=-25;z<25;z+=.8) {
    const near=z<-5 ? Math.min(path(x,z),Math.abs(x-6.6)) : path(x,z);
    const green=near>1.5+random()*.7;
    const palette=green?shades:sand;
    const shade=()=>palette[Math.floor(random()*5)];
    const a=ground(x,z),b=ground(x+.8,z),c=ground(x+.8,z+.8),d=ground(x,z+.8);
    const first=shade(),second=shade();
    if(z+.8>-22){
      g.tri(a,c,b,first); g.tri(a,d,c,second);
    }
    if(green && random()>.5 && z>-22) grass(x,z,.14+random()*.32);
    if(!green && random()>.94 && z>-22) g.rock(x,0,z,.12,.038,.08,0x847857,random()*6);
  }

  for(const [x,z,h] of [[-12,9,10],[-14,-6,9],[-15,-10,12],[10,-9,10],[13,-4,8],
      [6,3,11],[4,10,8],[-1,14,9],[15,11,10],[-16,18,8],[-15,-14,8],[9,-14,9]]){
    palm(x,z,h);
    for(let i=0;i<8;i++) fern(x+random()*3-1.5,z+random()*3-1.5,.4+random());
  }
  for(const [x,z] of [[-1,4],[-8,10],[10,-5],[14,14],[-14,2],[8,12],[-15,-11]]){
    g.rock(x,.18,z,1.48,1.08,1.32,0x545e48,.38);
    g.solid(x,.6,z,2.25,1.2,2);
    for(let i=0;i<10;i++) fern(x+random()*3-1.5,z+random()*3-1.5,.65+random());
  }
  for(let i=0;i<4;i++){
    const pt=(t,r)=>[[t,r],[r,-t],[-t,-r],[-r,t]][i];
    const backdropCount=i===2?0:11;
    for(let j=0;j<backdropCount;j++){
      const [x,z]=pt(j*4-20,24+random()*6);
      palm(x,z,7+random()*11,false);
      g.rock(x,3,z,5,3+random()*3,5,0x307047);
      const [u,v]=pt(j*10-50,42+random()*10);
      if(v>-10) g.rock(u,0,v,12,10+random()*16,15,0x32594e,random());
    }
    for(let j=0;j<75;j++){
      const [x,z]=pt(random()*42-21,18+random()*3.5);
      if(i===2 && Math.abs(x-6.6)<3.7)continue;
      fern(x,z,.9+random()*2);
      if(j%10===0) palm(x,z,5+random()*7);
    }
  }
  // Raised insulators keep the span above the shop roof and outside the tower deck.
  for(const height of [0,.38]){
    const y=t=>4.2+height+3.5*t-.8*t*(1-t);
    for(let i=0;i<20;i++){
      const a=i/20,b=(i+1)/20,dy=y(b)-y(a);
      g.box(-2.87,(y(a)+y(b))/2,-7.35+4.2*(a+b)/2,.035,.035,Math.hypot(.21,dy)+.01,0x151f26,-Math.atan2(dy,.21));
    }
  }
  g.box(-2.87,4.12,-7.35,.09,1,.09,0x151f26);
  g.box(-2.87,3.7,-7.48,.2,.1,.4,0x151f26);
  g.box(-2.87,7.14,-3.15,.09,2.05,.09,0x151f26);
  g.box(-2.87,6.22,-2.73,.14,.14,.94,0x151f26);
  for(const z of [-7.35,-3.15]) for(const y of z<-5?[4.2,4.58]:[7.7,8.08])
    g.cylinder(-2.87,y,z,.11,.11,.1,8,0xb4bfab,Math.PI/2);
  // Low foreground foliage along the shoulders of the path.
  for(const [x,z] of [[-2.2,12],[-2,11],[-1.4,11],[-3,13],[-6.3,13],[-7,12],[-.4,6],[3.3,4]]){
    fern(x,z,1.05+random()*.72);
    for(let i=0;i<5;i++){
      const a=i*2.4,dx=Math.sin(a)*.35,dz=Math.cos(a)*.35;
      const base=[x,.55,z],tip=[x+dx,.85+random()*.58,z+dz];
      g.tri(base,tip,[x+dx*.5-dz*.28,.95,z+dz*.5+dx*.28],i%2?0xff5322:0xf58a18);
    }
  }
  g.finish();
  seed=907;
  buildValley(g,random);
  createInscription(scene,g.solids);
  const covers=buildCoverProps(g);
  g.finish();
  const river=createRiver(scene,random);
  const falls=createCascade(scene,random);
  function update(dt){river(dt);falls(dt);}
  update(0);
  function setDestroyed(destroyed){
    structure.visible=!destroyed;
    wreck.visible=destroyed;
  }
  return {solids:g.solids,spawn:{x:6.6,y:0,z:-3},floorAt,update,setDestroyed,covers};
}
