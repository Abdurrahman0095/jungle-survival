// Finite segment versus the same solid boxes that block movement.
export function firstObstruction(a,b,{solids,floorAt}){
  let nearest=Infinity;
  for(const s of solids){
    let lo=0,hi=1;
    for(const axis of ['x','y','z']){
      const d=b[axis]-a[axis],min=s['min'+axis.toUpperCase()],max=s['max'+axis.toUpperCase()];
      if(Math.abs(d)<1e-10){if(a[axis]<min || a[axis]>max){lo=2;break;}}
      else{
        const u=(min-a[axis])/d,v=(max-a[axis])/d;
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
      }
    }
    if(lo<=hi)nearest=Math.min(nearest,lo);
  }
  const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*3);
  for(let i=1;i<steps;i++){
    const t=i/steps;
    if(t>=nearest)break;
    if(floorAt(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)>a.y+(b.y-a.y)*t){
      nearest=t;break;
    }
  }
  return nearest<=1?{x:a.x+(b.x-a.x)*nearest,y:a.y+(b.y-a.y)*nearest,z:a.z+(b.z-a.z)*nearest}:null;
}

export function clearSight(a,b,{solids,floorAt},radius=0){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  for(const s of solids){
    if(Math.max(a.x,b.x)<s.minX-radius || Math.min(a.x,b.x)>s.maxX+radius ||
       Math.max(a.z,b.z)<s.minZ-radius || Math.min(a.z,b.z)>s.maxZ+radius ||
       Math.max(a.y,b.y)<s.minY || Math.min(a.y,b.y)>s.maxY) continue;
    let lo=0, hi=1;
    if(dx){
      const u=(s.minX-radius-a.x)/dx,v=(s.maxX+radius-a.x)/dx;
      lo=Math.max(lo,Math.min(u,v)); hi=Math.min(hi,Math.max(u,v));
    }
    if(dz){
      const u=(s.minZ-radius-a.z)/dz,v=(s.maxZ+radius-a.z)/dz;
      lo=Math.max(lo,Math.min(u,v)); hi=Math.min(hi,Math.max(u,v));
    }
    if(dy){
      const u=(s.minY-a.y)/dy,v=(s.maxY-a.y)/dy;
      lo=Math.max(lo,Math.min(u,v)); hi=Math.min(hi,Math.max(u,v));
    }
    if(lo<=hi) return false;
  }
  if(Math.min(a.z,b.z)<-22){
    const steps=Math.ceil(Math.hypot(dx,dz)*2);
    for(let i=1;i<steps;i++){
      const t=i/steps;
      if(floorAt(a.x+dx*t,a.z+dz*t)>a.y+dy*t) return false;
    }
  }
  return true;
}

export function fits({solids},x,y,z,r){
  return !solids.some(b=>b.minY<y+2 && b.maxY>y+.01 &&
    x>b.minX-r && x<b.maxX+r && z>b.minZ-r && z<b.maxZ+r);
}
