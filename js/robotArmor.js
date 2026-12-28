// All dimensions in metres. +Z is the front of the suit.
const ivory = 0xfff6df, steel = 0x66707b, black = 0x161921, brass = 0xe59a42;
const red = 0xf32a20, wine = 0x981621, navy = 0x283866;

export function helmet({ball,box,tube}) {
  // Compact CRT casing. The stepped bezel leaves a square screen inset in the front.
  box(0,0,0,.34,.30,.28,ivory);
  box(0,0,-.144,.285,.255,.045,steel);
  box(0,0,-.18,.225,.21,.06,black);
  box(0,.016,.147,.302,.255,.036,steel);
  box(0,.021,.167,.278,.231,.018,black);
  box(0,.026,.179,.251,.204,.014,0x0c2829,0,0,0,true);
  // Subtle scan lines and a warm phosphor face made from square pixels.
  for(let i=0;i<8;i++)box(0,.11-i*.024,.187,.246,.002,.001,0x173b38,0,0,0,true);
  for(const s of [-1,1]){
    box(s*.059,.044,.19,.041,.049,.004,0xffc36a,0,0,0,true);
    box(s*.059-.006,.051,.193,.009,.016,.002,0xfff0ae,0,0,0,true);
    for(let i=0;i<5;i++)box(s*.171,.076-i*.03,-.022,.005,.012,.13,black);
    box(s*.153,-.13,.14,.016,.012,.012,steel);
    // Two telescopic aerials form the TV's V-shaped silhouette.
    ball(s*.073,.153,-.012,.02,.018,.02,black);
    tube(s*.073,.165,-.012,s*.143,.312,-.026,.007,steel,.005);
    tube(s*.143,.312,-.026,s*.187,.397,-.035,.004,ivory,.003);
    ball(s*.187,.397,-.035,.011,.011,.011,brass);
  }
  for(let i=-2;i<=2;i++)
    box(i*.019,-.046+Math.abs(i)*.007,.191,.017,.007,.003,0xffc36a,0,0,0,true);
  // Recessed tuning controls and a small power indicator below the screen.
  box(0,-.124,.145,.20,.024,.016,black);
  for(const x of [-.04,0,.04])box(x,-.124,.155,.018,.006,.003,steel);
  tube(.129,-.122,.141,.129,-.122,.158,.014,brass);
  box(-.133,-.123,.155,.009,.008,.003,0x71ffd4,0,0,0,true);
}

export function waist({box,shell,ball,tube}) {
  shell([[-.06,.166,.11],[.094,.171,.112],[.138,.122,.094]],black);
  for(const s of [-1,1]){
    ball(s*.123,.014,0,.09,.092,.098,black);
    box(s*.146,.049,.09,.031,.082,.046,steel);
    box(s*.127,.056,.127,.089,.062,.047,black);
    tube(s*.123,.07,.155,s*.123,.07,.16,.012,brass);
    box(s*.135,.069,.056,.061,.061,.072,steel);
  }
  for(let i=0;i<3;i++) tube(0,.095+i*.021,0,0,.102+i*.021,0,.1,steel);
  shell([[.017,.196,.134],[.073,.197,.133]],wine);
  box(0,.047,.134,.103,.071,.025,steel);
  box(0,.047,.15,.073,.042,.01,black);
}

export function torso({ box, tube, shell, ball, glow }) {
  shell([[-.044,.15,.091],[.06,.192,.117],[.22,.119,.086],
    [.41,.184,.128],[.52,.215,.119],[.57,.14,.092]],black);
  for (let i=0;i<4;i++) tube(0,.086+i*.036,0,0,.107+i*.036,0,.098,steel);
  tube(0,.48,0,0,.689,0,.067,black);
  for (let i=0;i<4;i++) tube(0,.57+.024*i,0,0,.58+.024*i,0,.07,steel);
  for (const s of [-1,1]) {
    tube(s*.09,.065,.056,s*.151,.31,.053,.026,brass);
    tube(s*.09,.065,.056,s*.12,.18,.054,.034,black);
    tube(s*.087,.47,0,s*.29,.495,0,.074,steel);
    box(s*.155,.387,0,.058,.228,.2,steel,0,0,-s*.16);
    for(let i=0;i<5;i++) box(s*.134,.308+i*.029,.11,.041,.016,.018,black);
  }
  box(0,.382,.127,.218,.268,.044,ivory);
  box(0,.517,.129,.224,.022,.045,steel);
  for (const s of [-1,1]) {
    tube(s*.092,.527,.13,s*.092,.534,.13,.009,black);
    tube(s*.092,.534,.13,s*.092,.536,.13,.005,brass);
    box(s*.117,.377,.119,.012,.235,.034,black);
  }
  for (let i=-4;i<=4;i++) box(i*.015,.529,.129,.009,.004,.023,black);
  box(0,.484,.15,.174,.011,.009,black);
  glow(.067,.465,.152,.013,.006,.003,0xff8722);
  // Two stencilled digits on the front plate.
  for(const x of [-.033,.033]){
    for (const y of [.35,.428]) box(x,y,.151,.049,.014,.006,black);
    for (const s of [-1,1]) box(x+s*.018,.389,.151,.013,.069,.006,black);
  }
  box(.033,.39,.151,.04,.012,.006,black);
  box(.015,.37,.152,.016,.024,.007,ivory);
}

export function upperArm({box,tube,shell,ball},s) {
  tube(0,0,0,0,-.32,0,.04,black);
  tube(0,-.109,0,0,-.241,0,.07,ivory,.055);
  tube(0,-.23,0,0,-.251,0,.06,steel);
  ball(0,-.32,0,.061,.063,.065,black);
  tube(s*.04,-.32,0,s*.07,-.32,0,.037,brass);
  shell([[-.126,.134,.13],[-.095,.148,.154],[.021,.151,.158],
    [.087,.126,.137],[.124,.074,.093],[.128,.045,.054]],red,16);
  shell([[-.132,.131,.131],[-.114,.144,.146]],wine,16);
  shell([[-.103,.149,.153],[-.095,.15,.156]],ivory,16);
  // White roundel follows the curve of the shoulder.
  function point(a) {
    const u=.49+.274*Math.cos(a);
    return [s*.152*Math.sin(u),-.018+.044*Math.sin(a),.16*Math.cos(u)];
  }
  for(let i=0;i<16;i++) tube(...point(i*Math.PI/8),...point((i+1)*Math.PI/8),.005,ivory);
  for(const i of [-1,1]) box(s*.071,-.018+i*.009,.141,.032,.009,.012,ivory,0,s*.49);
}

export function forearm({box,tube,shell},s) {
  tube(0,0,0,0,-.29,0,.043,black);
  shell([[-.247,.05,.052],[-.103,.073,.075],[-.041,.059,.063]],ivory,10);
  box(s*.059,-.14,0,.017,.117,.037,steel,0,0,-s*.12);
  for (const y of [-.248,-.08]) tube(0,y,0,0,y+.016,0,y<-.2 ? .054 : .072,black);
  tube(0,-.27,0,0,-.259,0,.048,brass);
}

// Fingers extend down local Y, palm faces +Z. Mirror the thumb on each hand.
export function hand({box,ball,tube},s) {
  ball(0,0,0,.041,.04,.038,black);
  box(0,-.05,0,.113,.09,.048,black);
  box(0,-.051,-.025,.095,.063,.019,ivory);
  box(0,-.05,-.036,.061,.019,.008,red);
  for (const x of [-.037,.037]) {
    for (const y of [-.032,-.071]) ball(x,y,-.035,.004,.004,.002,steel);
  }
}

export function thumb({tube},s){
  tube(-s*.044,-.03,0,-s*.083,-.077,.007,.018,black);
  tube(-s*.083,-.077,.007,-s*.092,-.11,.013,.014,steel);
}

export function wrappedThumb({tube,ball},s){
  tube(-s*.04,-.026,0,-s*.063,-.032,.034,.019,black);
  ball(-s*.063,-.032,.034,.018,.018,.018,steel);
  tube(-s*.063,-.032,.034,-s*.061,-.053,.068,.017,steel);
  tube(-s*.061,-.053,.068,-s*.028,-.076,.082,.016,black);
  ball(-s*.026,-.076,.082,.015,.015,.015,brass);
}

export function fingers({ball,tube,box},s){
  for(let i=0;i<4;i++){
    const x=s*(i-1.5)*.029;
    ball(x,0,0,.015,.017,.019,steel);
    tube(x,0,0,x,-.05,0,.013,black,.012);
    box(x,-.024,-.011,.019,.028,.009,steel);
  }
}

export function fingertips({tube,box},s){
  for(let i=0;i<4;i++){
    const x=s*(i-1.5)*.029, len=[.037,.047,.038,.028][i];
    tube(x,0,0,x*1.16,-len,0,.012,black,.01);
    box(x*1.13,.009-len,-.009,.017,.014,.007,brass);
  }
}

export function thigh({box,tube,shell,ball},s) {
  shell([[-.415,.078,.079],[-.348,.11,.104],[-.307,.104,.102],
    [-.158,.117,.12],[-.08,.12,.115],[.012,.084,.085]],navy);
  box(s*.103,-.187,.027,.048,.182,.145,0x1c2847,0,0,-s*.06);
  box(s*.126,-.14,.026,.025,.054,.151,0x394977);
  box(s*.082,-.186,.099,.025,.116,.025,black);
  box(s*.082,-.144,.112,.02,.034,.01,brass);
  tube(0,-.277,0,0,-.25,0,.115,black);
  ball(0,-.43,0,.084,.087,.092,black);
  tube(s*.066,-.43,0,s*.095,-.43,0,.049,steel);
}

export function shin({box,shell,tube}) {
  shell([[-.378,.069,.072],[-.329,.1,.091],[-.307,.085,.089],
    [-.251,.103,.1],[-.22,.096,.095],[-.12,.109,.106],[-.01,.082,.075]],navy);
  box(0,-.021,.082,.133,.124,.044,black,.1);
  box(0,-.019,.105,.103,.073,.018,steel,.1);
  box(0,-.025,.116,.066,.019,.006,black,.1);
  tube(0,-.4,0,0,-.347,0,.078,black);
}

export function shoe({shell,box,tube},s) {
  shell([[-.1,.074,.14,0,.068],[-.074,.085,.155,0,.066],
    [-.051,.085,.156,0,.065]],ivory);
  shell([[-.053,.085,.154,0,.064],[-.015,.082,.148,0,.06],
    [.019,.078,.128,0,.044],[.069,.077,.081],[.102,.074,.077]],black);
  box(0,.066,.077,.085,.045,.022,wine);
  for (let i=0;i<4;i++) tube(-.044,.063-i*.012,.103+i*.019,.044,.063-i*.012,.103+i*.019,.006,ivory);
  shell([[-.025,.066,.043,0,.172],[-.008,.062,.041,0,.172],[.007,.054,.03,0,.172]],steel);
  box(s*.076,-.013,.064,.012,.021,.097,ivory,.34);
}
