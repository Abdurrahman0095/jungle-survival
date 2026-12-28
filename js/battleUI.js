import {powerCost,armorCost,towerRepairQuote} from './waves.js';
const el=id=>document.getElementById(id);
function label(id,text){
  const node=el(id);
  if(node.textContent!==text) node.textContent=text;
}
const seconds=t=>Math.max(0,Math.ceil(t-1e-8));
let best=0;
const recordKey='jungle-survival.best.v1';
export function refreshRecord(){
  try{
    const saved=Number(localStorage.getItem(recordKey));
    if(Number.isSafeInteger(saved) && saved>=0)best=Math.max(best,saved);
  }catch{}
  label('menuBest',String(best));
}
export function results({wave,score}){
  refreshRecord();
  best=Math.max(score,best);
  try{localStorage.setItem(recordKey,String(best));}catch{}
  label('endWave',String(wave));
  label('endScore',String(score));
  label('best',String(best));
  label('menuBest',String(best));
}

export function paintBattle(battle){
  const {run:r,bots,guns,shield,placeOK,hitTime}=battle;
  const hp=r.hp/r.maxHp;
  el('damage').style.opacity=Math.min(1,r.flash*2.7);
  el('vitals').classList.toggle('low',hp<=.3);
  el('life').firstElementChild.style.transform='scaleX('+hp+')';
  label('hp',r.hp+' / '+r.maxHp);
  label('towerLabel','Вышка  '+r.towerHp+' / 1000');
  el('towerPanel').classList.toggle('alert',r.towerFlash>0 || r.towerHp<=250);
  el('structure').firstElementChild.style.transform='scaleX('+r.towerHp/1000+')';
  el('respawn').hidden=!r.respawn;
  if(r.respawn) label('returnIn',seconds(r.respawn)+' с');
  const boss=bots.find(b=>b.kind==='boss');
  el('bossPanel').hidden=!boss;
  if(boss) label('bossPanel','БОСС   '+boss.hp+' / '+boss.max);
  const nearest=bots.reduce((min,b)=>Math.min(min,Math.hypot(b.position.x,b.position.z)),Infinity);
  label('wave',r.rest?'Волна '+(r.wave+1)+' через '+seconds(r.rest)+' с':'Волна '+r.wave);
  label('count',r.rest?'Enter — начать волну · Припасы на карте '+battle.loot.count:'Роботы · '+(bots.length+r.remaining)+(nearest>30 && bots.length?'   /   До вышки '+Math.round(nearest)+' м':''));
  el('wavePanel').classList.toggle('rest',!!r.rest);
  label('score','Счёт  '+r.score);
  label('loot','Монеты '+r.coins+'   ·   Лом '+r.scrap+(battle.loot.notice?'   ·   '+battle.loot.notice:''));
  el('assets').hidden=!shield.hp && !guns.length;
  label('assets',[shield.hp?'Щит '+shield.hp+' / 180':'',...guns.map((g,i)=>'П'+(i+1)+' · '+Math.ceil(g.hp)+' / '+g.max)].filter(Boolean).join('     '));
  el('buildHint').hidden=!r.stock || !r.hp;
  label('buildHint','Пулемёт × '+r.stock+'   ·   '+(placeOK?'G — установить':'Найдите ровное свободное место'));
  document.querySelector('.reticle').classList.toggle('hit',hitTime>0);
}

export function paintStation(battle){
  const {run:r,guns,shield}=battle;
  const shop=el('station').dataset.shop==='true';
  const funds=shop?r.coins:r.scrap;
  const total=guns.length+r.stock;
  const towerRepair=towerRepairQuote(r.towerHp);
  label('wallet',(shop?'Монеты  ':'Металлолом  ')+funds);
  const items=shop?[
    ['gun','Автопулемёт','300 HP · Броня −50% урона · G — установить · '+total+' / 4',85,total>=4?'Лимит':''],
    ['shield','Силовой щит','180 HP · Защищает ворота от роботов',50,shield.hp?'Активен':'']
  ]:[
    ['power','Усиление оружия','Урон автомата '+r.damage+' → '+(r.damage+1)+' · Катана +1',powerCost(r.damage)],
    ['armor','Усиление корпуса','Макс. здоровье '+r.maxHp+' → '+(r.maxHp+25),armorCost(r.maxHp)],
    ['repair','Ремонт','Восстановить до 50 HP · '+r.hp+' / '+r.maxHp,10,r.hp===r.maxHp?'Исправен':''],
    ['towerRepair','Ремонт вышки','Восстановить '+towerRepair.heal+' HP · Вышка '+r.towerHp+' / 1000',
      towerRepair.cost,!r.towerHp?'Разрушена':r.towerHp>=1000?'Исправна':'']
  ];
  el('offers').replaceChildren();
  for(const [key,name,detail,cost,reason] of items){
    const row=document.createElement('div'),button=document.createElement('button');
    row.innerHTML='<div><strong>'+name+'</strong><small>'+detail+'</small></div>';
    button.textContent=reason || (key==='towerRepair'?'Починить · ':'Купить · ')+cost;
    button.disabled=!!reason || funds<cost || !r.rest;
    button.dataset.key=key;
    button.onclick=()=>{if(battle.buy(key)) paintStation(battle);};
    row.append(button);
    el('offers').append(row);
  }
  countdown(r);
}
export function countdown(r){
  label('deadline','Волна '+(r.wave+1)+' через '+seconds(r.rest)+' с · Enter — начать сейчас');
}
