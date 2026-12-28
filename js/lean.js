// Sweep a camera-sized box sideways. Return the largest safe fraction.
export function leanFraction(x,y,z,dx,dz,solids,floorAt=()=>-Infinity){
  let limit=1;
  const r=.12;
  for(const s of solids){
    if(y+r<=s.minY || y-r>=s.maxY)continue;
    let lo=0,hi=limit;
    for(const [p,d,min,max] of [[x,dx,s.minX-r,s.maxX+r],[z,dz,s.minZ-r,s.maxZ+r]]){
      if(Math.abs(d)<1e-10){if(p<=min || p>=max){lo=2;break;}}
      else{
        const a=(min-p)/d,b=(max-p)/d;
        lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
      }
    }
    if(lo<=hi && hi>=0)limit=Math.max(0,lo-.002);
  }
  for(let i=1;i<=16;i++){
    const t=limit*i/16;
    if(floorAt(x+dx*t,z+dz*t)>y-r)return limit*(i-1)/16;
  }
  return limit;
}
