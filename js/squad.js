const roles=['gunner','blade','tank','gunner','tank','blade'];
const earlyRoles=['gunner','gunner','blade','gunner','tank','gunner','gunner','blade'];
export function enemyType(wave,index){
  if(wave%10===0 && index===0) return 'boss';
  if(wave===1)return 'gunner';
  if(wave<4)return index%4===2?'blade':'gunner';
  if(wave<10)return earlyRoles[index%earlyRoles.length];
  return roles[index%roles.length];
}

export function stats(kind,wave){
  const hp=wave+5+Math.floor(Math.max(0,wave-5)*.6), damage=10+Math.floor(1.5*(wave-1));
  const speed=Math.min(5,2.6+.12*(wave-1));
  const delay=Math.max(.75,1.75-.04*(wave-1));
  const base={hp,damage,speed,range:21,scale:1,delay};
  switch(kind){
    case 'blade': return {...base,hp:Math.ceil(hp*.85),range:2.35,speed:speed*1.55,delay:Math.max(.4,delay*.55)};
    case 'tank': return {...base,hp:Math.ceil(hp*1.8),range:24,speed:speed*.78,delay:delay*1.2};
    case 'boss': return {...base,hp:hp*8,damage:damage*2,range:26,scale:1.48,delay:delay*.7};
    default: return base;
  }
}
