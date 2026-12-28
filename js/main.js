import {createWeapons} from './weapons.js';
import {createAudio} from './audio.js';
import * as THREE from 'three';
import {createArena} from './arena.js';
import {createRobot} from './robot.js';
import {createPlayer} from './player.js';
import {createUI} from './ui.js';
import {paintBattle} from './battleUI.js';
import {createClock} from './solar.js';
import {createSky} from './sky.js';

const canvas=document.querySelector('#view');
const scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
const menuCamera=new THREE.PerspectiveCamera(49,1,.1,210);
const camera=new THREE.PerspectiveCamera(74,1,.08,210);
menuCamera.position.set(-7,.62,17);
menuCamera.lookAt(0,3.25,0);
let dirty=true;
function resize(){
  dirty=true;
  const w=innerWidth,h=innerHeight;
  renderer.setSize(w,h);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
  menuCamera.fov=Math.max(49,Math.min(68,64*h/w));
  const offset=.274+Math.max(0,1.77-w/h)*.17;
  menuCamera.setViewOffset(w,h,-w*offset,0,w,h);
}
window.addEventListener('resize',resize);
resize();

const arena=createArena(scene);
const sound=createAudio();
const weapons=createWeapons(scene,camera,canvas,sound,arena);
const {battle}=weapons;
const sky=createSky(scene);
const player=createPlayer(camera,arena.solids,arena.spawn,arena.floorAt);
const robot=createRobot(scene);

const prompt=document.createElement('span');
prompt.style.cssText='position:absolute;bottom:18%;background:#10231ddd;padding:8px 14px;color:white';
document.querySelector('#hud').append(prompt);
let cycle=createClock();
let mode='menu',shadowAge=1;
function nearbyStation(){
  const {x,y,z}=camera.position;
  if(y>3 || z< -7.83 || z> -5.35 || x< -13 || x> -1) return '';
  return x< -7 ? 'Верстак' : 'Магазин';
}
const ui=createUI(canvas,player,nearbyStation,battle,next=>{
  if(next==='menu' || (mode==='over' && next==='play')){
    battle.reset();
    player.reset();
    weapons.mode('menu');
    cycle=createClock();
    prompt.hidden=true;
  }
  mode=next;
  weapons.mode(next==='play' && !battle.run.hp?'down':next);
  sound.play(mode==='play' || mode==='station');
  clock.disabled=mode!=='menu';
  last=performance.now();
  shadowAge=1;
  dirty=true;
},sound);

const clock=document.querySelector('#clock');
const time=document.querySelector('#time');
const phase=document.querySelector('#phase');
function skip(){
  if(mode!=='play' && mode!=='menu') return;
  dirty=true;
  cycle.skip();
  shadowAge=1;
}
clock.addEventListener('click',skip);
document.addEventListener('keydown',e=>{if(e.code==='KeyT' && !e.repeat && !e.ctrlKey) skip();});
document.querySelector('#fullscreen').addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{document.querySelector('#status').textContent='Для полного экрана нажмите F11';}
});

function respawn(){
  player.reset();
  weapons.mode('menu');
  weapons.mode('play');
  weapons.update(0,player.motion);
  robot.update(0,camera,player.motion);
}
let last=performance.now(),lastMinute=-1;
function frame(now){
  const dt=Math.max(0,Math.min(.1,(now-last)/1000));
  last=now;
  const active=mode==='play';
  requestAnimationFrame(frame);
  const shopping=mode==='station';
  const skipping=(active || shopping || mode==='menu') && cycle.skipping;
  if(!active && !shopping && !dirty && !skipping) return;
  if(active || shopping || mode==='menu') cycle.advance(dt,active || shopping);
  const hour=cycle.hour;
  dirty=false;
  if(active && battle.run.hp){
    player.update(dt);
    sound.update(dt,hour,camera.position,player.motion,camera.rotation.y);
    weapons.update(dt,player.motion);
    robot.update(dt,camera,player.motion);
  }
  if(active || shopping){
    const wasAlive=battle.run.hp>0;
    battle.update(dt,respawn);
    if(wasAlive && !battle.run.hp){
      weapons.mode('down');
      player.clear();
    }
    paintBattle(battle);
    if(shopping) ui.shopTick();
    if(!battle.run.towerHp){shadowAge=1;ui.end();}
    const station=nearbyStation();
    prompt.hidden=!battle.run.hp || !station && !player.motion.climbing && !player.nearLadder();
    prompt.textContent=station ? battle.run.rest ? `F — ${station}` : `${station} · Между волнами` : player.motion.climbing?'W / S — вручную   ·   F — отпустить':player.motion.groundY>3?'F — спуститься':'F — подняться';
    arena.update(dt);
    shadowAge+=dt;
  }
  if(mode==='menu') robot.showMenu(true);
  const view=mode==='menu'?menuCamera:camera;
  const minute=Math.floor(hour*60+1e-7)%1440;
  if(minute!==lastMinute){
    lastMinute=minute;
    const dark=hour<6 || hour>=18;
    clock.classList.toggle('dark',dark);
    phase.textContent=hour>=5.25 && hour<6.75 ? 'Рассвет' :
      hour>=17.25 && hour<18.75 ? 'Закат' : dark ? 'Ночь' : 'День';
    time.textContent=[Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  sky(hour,view);
  if(skipping || shadowAge>=.12){
    renderer.shadowMap.needsUpdate=true;
    shadowAge=0;
  }
  renderer.render(scene,view);
}
frame(last);
ui.ready();
