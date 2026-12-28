export function needsDesktopInput({userAgent='',mobile=false,touchPoints=0,coarse=false,fine=false}={}){
  return mobile || /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(userAgent) ||
    (touchPoints>0 && coarse && !fine);
}
