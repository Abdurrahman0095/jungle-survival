export function buildGun(g){
  const C=0x263039, CREAM=0xd6d6c9, ORANGE=0xff7a1a;

  // Receiver
  g.box(0,0,0, .105,.075,.34, C);
  // Top spine / handguard
  g.box(0,.041,-.17, .088,.014,.26, C);
  // Underbarrel rail
  g.box(0,-.045,-.17, .082,.012,.24, C);
  // Rail teeth
  for(let i=0;i<6;i++) g.box(0,-.052,-.27+i*.035, .086,.006,.018, CREAM);

  g.box(0,0,-.256,.08,.08,.2,CREAM);
  for(let i=0;i<6;i++) g.box(0,.01,-.32+i*.023,.081,.021,.012,C);
  g.box(0,.048,0,.074,.02,.29,C);
  // Vented barrel jacket with a tapered collar.
  g.tube(0,.01,-.35,0,.01,-.49,.033,0x444c4f,.026);
  for(let i=0;i<5;i++) g.tube(0,.01,-.36-i*.023,0,.01,-.37-i*.023,.034,C);
  g.tube(0,.01,-.48,0,.01,-.498,.03,ORANGE);
  // Barrel
  g.tube(0,.01,-.34, 0,.01,-.65, .018, C);
  // Muzzle brake
  g.box(0,.01,-.65, .045,.045,.05, ORANGE);
  g.box(0,-.018,-.655, .05,.007,.05, C);
  g.box(0,.028,-.655, .05,.007,.05, C);

  // Low open reflex sight and ribbed mount.
  g.box(0,.059,-.035,.066,.007,.35,0x111921);
  for(let i=0;i<18;i++) g.box(0,.065,-.205+i*.019,.071,.007,.011,0x48515a);
  g.box(0,.074,-.028,.078,.016,.095,0x141b24);
  for(const s of [-1,1]){
    g.box(.031*s,.099,-.027,.009,.05,.029,0x1b262f,0,0,s*.14);
    g.box(.031*s,.099,-.011,.008,.047,.004,0x839090,0,0,s*.14);
    g.box(.028*s,.083,.018,.012,.005,.006,ORANGE);
  }
  g.box(0,.122,-.027,.061,.009,.03,0x27323b);
  g.glow(0,.101,-.035,.003,.003,.003,0x64ffde);

  g.box(0,-.045,-.055,.084,.03,.098,C);
  // Grip
  g.box(0,-.075,.1, .05,.09,.05, C, 0,0,.12);
  // Trigger guard
  g.box(0,-.055,.075, .03,.007,.05, C);

  // Stock
  g.box(0,-.005,.15, .07,.06,.12, C);
  g.box(0,-.005,.21, .074,.064,.02, ORANGE);
  g.box(0,-.005,.15, .03,.02,.12, CREAM);

  // Cheek pad, recessed slide track and painted identification marks.
  g.box(0,.029,.167,.085,.025,.089,0x161e26);
  for(let i=0;i<5;i++) g.box(0,.043,.144+i*.013,.076,.004,.006,0x37434b);
  for(const s of [-1,1]){
    g.box(s*.053,0,-.047,.005,.056,.216,0x647078);
    g.box(s*.056,.008,-.04,.004,.027,.19,0x11191e);
    g.box(s*.056,-.021,-.04,.005,.007,.185,ORANGE);
    for(let i=0;i<3;i++) g.box(s*.053,0,.084+i*.019,.005,.037,.01,ORANGE,-.45);
    for(const z of [-.146,.053,.147]) g.tube(s*.052,.019,z,s*.058,.019,z,.006,0xabb7bd);
  }

  // Front sight
  g.box(0,.05,-.3, .012,.02,.012, CREAM);
}

export function buildBolt({box,tube}){
  box(-.059,.008,0,.009,.019,.062,0x96a1a6);
  tube(-.058,.008,0,-.112,.008,0,.011,0x212933);
  box(-.104,.008,0,.044,.027,.034,0x303a42);
  box(-.125,.008,0,.006,.02,.025,0xff8821);
  for(let i=-1;i<=1;i++) box(-.105+i*.01,.023,0,.005,.003,.028,0x889399);
}

export function buildBlade({box,tube}){
  const edge=0xf5ffff,steel=0x7895aa,gold=0xf6a440,wrap=0x14202c;
  tube(0,-.19,0,0,.115,0,.026,wrap);
  for(let i=0;i<12;i++) box(0,-.17+i*.023,0,.053,.008,.035,0x843328,0,0,i%2 ? .4 : -.4);
  tube(0,.107,0,0,.124,0,.08,gold);
  tube(0,.124,0,0,.131,0,.069,wrap);
  // The blade extends along +Y, with the cutting edge on the -Z side of the grip.
  box(0,.15,0,.024,.044,.057,gold);
  for(let i=0;i<14;i++){
    const y=.17+i*.055, z=.00032*i*(i-13), w=i>11 ? .046-(i-11)*.014:.046;
    const tilt=(i-6.5)*.0116;
    box(0,y,z,.013,.057,w,steel,tilt);
    box(0,y,z-w/2,.014,.057,.009,edge,tilt);
    for(const s of [-1,1]) box(s*.007,y,z+w*.28,.003,.056,.004,wrap,tilt);
  }
}


export function buildMagazine({box}){
  box(0,-.081,0,.063,.17,.082,0x353c41);
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++) box(s*.032,-.075,i*.021,.004,.102,.008,0x171d24);
  }
  box(0,-.137,0,.068,.017,.087,0xff7926);
  box(0,-.169,0,.074,.014,.091,0xd7d5c9);
}
