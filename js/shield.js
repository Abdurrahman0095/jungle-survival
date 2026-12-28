// Finite segment against the visible gateway field, including endpoint hits.
export function shieldIntersection(a,b){
  const dz=b.z-a.z;
  if(Math.abs(dz)<1e-9) return null;
  const t=(-22-a.z)/dz;
  if(t<0 || t>1) return null;
  const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  return x>=4.75-1e-6 && x<=8.45+1e-6 && y>=-1e-6 && y<=3.2+1e-6 ?
    {x,y,z:-22} : null;
}
