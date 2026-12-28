// Phase advances by PI per footfall, measured from actual ground travel.
export const phaseRate=(run,crouch)=>crouch ? 4.8 : run ? 2 : 2.65;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

export function sampleStep(phase,side,run,crouch){
  const t=(phase/Math.PI+(side===1?1.5:.5))%2;
  const length=Math.PI*(crouch/phaseRate(0,1)+(1-crouch)*
    ((1-run)/phaseRate(0,0)+run/phaseRate(1,0)));
  const contact=1-.37*run;
  const planted=t<contact;
  const u=Math.max(0,(t-contact)/(2-contact));
  // During support, cancel the body's travel exactly. During swing the
  // ankle advances two footfalls in world space, easing into heel strike.
  const z=length*(.43*contact-t+2*smooth(u));
  const heel=-.24, push=.69+.16*run;
  const toe=planted ? heel*(1-smooth(t/(.22*contact)))+
    push*smooth((t/contact-.68)/.32) :
    push-(push-heel)*smooth((u-.09)/.73);
  const lift=(.105+.105*run-.042*crouch)*Math.sin(Math.PI*u)**2;
  return {z,lift,toe,planted};
}

// Roll the boot around the contacting edge instead of rotating it through the floor.
export function solePivot(toe){
  const edge=toe>0?.208:-.072;
  const sin=Math.sin(toe), cos=Math.cos(toe);
  return {z:edge*(1-cos)+.1*sin, lift:edge*sin+.1*(cos-1)};
}
