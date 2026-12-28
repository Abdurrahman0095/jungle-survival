export function buildOutpost(box, sign, solid) {
  const teal = 0x254341, olive = 0x636949, steel = 0x18272b;
  for (const x of [-10, -4]) {
    const shop = x > -6;
    const accent = shop ? 0x4eedeb : 0xffaa26;
    solid(x,1.8,-10,6,3.6,4.35);
    box(x,1.75,-12,5.9,3.5,.2,olive);
    box(x,3.5,-9.85,6,.22,4.9,steel);
    box(x,3.63,-9.85,6,.06,4.9,olive);
    for(const dir of [-1,1]){
      const side=x+dir*2.85;
      box(side,1.75,-10,.22,3.5,4,teal);
      box(side,1.7,-8,.3,3.4,.4,steel);
      box(side,1.8,-7.78,.13,1.3,.05,accent,0,0,0,true);
      for(let j=0;j<7;j++) box(side,1.75,-8.4-j*.54,.27,3.45,.09,steel);
    }
    box(x,2.98,-7.78,5.9,.86,.4,teal);
    sign(shop?'МАГАЗИН':'ВЕРСТАК',x,2.98,-7.56,3.62,.65,shop?'#55f9e9':'#ffb326','#102225');
    box(x,2.53,-8.35,4.5,.05,.22,0xffefb5,0,0,0,true);
    for(const k of [-1,1]) for(let i=0;i<3;i++)
      box(x+k*2.32+(i-1)*.18,2.98,-7.565,.1,.42,.04,accent,0,0,.37);
    box(x,.49,-8.5,5.6,.98,1,teal);
    box(x,1,-8.5,5.65,.12,1.12,0x966141);
    for(const dx of [-1.6,0,1.6]){
      box(x+dx,.51,-7.97,1.48,.65,.1,olive);
      box(x+dx,.7,-7.89,.38,.07,.07,steel);
    }
    for(let i=0;i<2;i++){
      const y=1+i*.7;
      box(x,y,-11.4,5.4,.1,.94,steel);
      for(let j=0;j<6;j++){
        const sx=x-2.1+j*.83;
        box(sx,y+.28,-11.35,.73,.46,.64,j%2?olive:teal);
        box(sx,y+.33,-11.02,.52,.06,.02,accent,0,0,0,true);
      }
    }
    box(x+1.6,1.38,-8.44,.95,.64,.18,steel);
    box(x+1.6,1.4,-8.34,.81,.45,.03,accent,0,0,0,true);
    if(shop){
      for(let i=0;i<3;i++){
        box(x-1.6+i*.54,1.34,-8.5,.4,.56,.45,steel);
        box(x-1.6+i*.54,1.36,-8.5,.43,.27,.48,accent);
      }
    }else{
      box(x-1.65,1.24,-8.5,1.16,.36,.48,0xb63818);
      box(x-1.65,1.45,-8.5,1.2,.09,.51,steel);
      box(x-1.65,1.52,-8.5,.39,.11,.08,steel);
      box(x-.42,1.12,-8.46,.65,.07,.08,0x57361d,0,.7);
      box(x-.15,1.14,-8.68,.14,.12,.32,0x929693,0,.7);
    }
  }
}
