import {riverZ,riverWidth} from './terrain.js';
// footsteps.js – procedural Web Audio footsteps & jungle bird chirps
// No audio files; noise + oscillators only.

// --- helper: create a white-noise buffer ---
function _noiseBuf(ctx, seconds = 0.5) {
  const rate = ctx.sampleRate;
  const len = (rate * seconds) | 0;
  const buf = ctx.createBuffer(1, len, rate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}


export function step(ctx, out, run = 0.5, metal = false) {
  const now = ctx.currentTime;

  // Thump: lowpass-filtered noise burst
  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(0, now);
  thumpGain.gain.linearRampToValueAtTime(0.25 + run * 0.35, now + 0.005);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12 + run * 0.06);
  thumpGain.connect(out);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(metal ? 400 : 150, now + 0.005);
  lp.frequency.exponentialRampToValueAtTime(60, now + 0.12);
  lp.Q.value = metal ? 6 : 2;
  lp.connect(thumpGain);

  const noise = ctx.createBufferSource();
  noise.buffer = _noiseBuf(ctx, 0.2);
  noise.connect(lp);
  noise.start(now);
  noise.stop(now + 0.2);

  // Click: short highpass noise transient
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0, now);
  clickGain.gain.linearRampToValueAtTime(0.045 + run * 0.065, now + 0.002);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  clickGain.connect(out);

  const hp = ctx.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.setValueAtTime(metal ? 3100 : 1700, now);
  hp.Q.value = 1;
  hp.connect(clickGain);

  const clickSrc = ctx.createBufferSource();
  clickSrc.buffer = _noiseBuf(ctx, 0.05);
  clickSrc.connect(hp);
  clickSrc.start(now);
  clickSrc.stop(now + 0.05);

  // Optional metallic ring (metal only)
  if (metal) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1600, now);
    osc.frequency.exponentialRampToValueAtTime(1300, now + 0.08);

    const ringGain = ctx.createGain();
    ringGain.gain.setValueAtTime(0, now);
    ringGain.gain.linearRampToValueAtTime(0.06 + run * 0.08, now + 0.003);
    ringGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    ringGain.connect(out);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 12;
    bp.connect(ringGain);

    osc.connect(bp);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}


export function bird(ctx, out) {
  const now = ctx.currentTime;
  const dur = 0.15 + Math.random() * 0.1;

  const osc = ctx.createOscillator();
  osc.type = 'sine';

  // Base frequency: random chirp pitch
  const f0 = 1150 + Math.random() * 1350;
  const fPeak = f0 * (1.2 + Math.random() * 0.4);

  osc.frequency.setValueAtTime(f0 * 0.8, now);
  osc.frequency.linearRampToValueAtTime(fPeak, now + dur * 0.4);
  osc.frequency.linearRampToValueAtTime(f0 * 0.85, now + dur);

  // Vibrato (LFO on frequency)
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 30 + Math.random() * 20;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 150 + Math.random() * 200;
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  // Band-pass filter to shape the whistle
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = f0;
  bp.Q.value = 8;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.025, now + dur * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  osc.connect(bp);
  bp.connect(gain);
  gain.connect(out);

  osc.start(now);
  lfo.start(now);
  osc.stop(now + dur);
  lfo.stop(now + dur);
}

export function createAudio(){
  let burst;
  let ctx,out,wind,water,falls,insects,slide,hum;
  let volume=1,playing=false;
  try{
    const saved=globalThis.localStorage.getItem('jungle-survival.volume.v1');
    const n=saved===null || saved.trim()===''?1:Number(saved);
    if(Number.isFinite(n))volume=Math.max(0,Math.min(1,n));
  }catch{}
  function setVolume(value){
    const n=Number(value);
    if(!Number.isFinite(n))return;
    volume=Math.max(0,Math.min(1,n));
    try{globalThis.localStorage.setItem('jungle-survival.volume.v1',String(volume));}catch{}
    if(out){
      const t=ctx.currentTime,target=.65*volume;
      out.gain.cancelScheduledValues(t);
      if(!playing || volume===0)out.gain.setValueAtTime(target,t);
      else{
        out.gain.setValueAtTime(out.gain.value,t);
        out.gain.linearRampToValueAtTime(target,t+.025);
      }
    }
  }
  const listener={x:0,y:0,z:0};
  let listenerYaw=0;
  let nextCall=.5,lastStep=0,airborne=false;
  function layer(freq,type='bandpass'){
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    source.buffer=_noiseBuf(ctx,3+Math.random());
    source.loop=true;
    filter.type=type;
    filter.frequency.value=freq;
    gain.gain.value=0;
    source.connect(filter).connect(gain).connect(out);
    source.start();
    return value=>gain.gain.setTargetAtTime(value,ctx.currentTime,.075);
  }
  function play(active){
    playing=!!active;
    if(!active){ctx?.suspend();return;}
    if(!window.AudioContext) return;
    if(!ctx){
      ctx=new AudioContext();
      burst=_noiseBuf(ctx,.7);
      out=ctx.createGain();
      out.gain.value=.65*volume;
      out.connect(ctx.destination);
      wind=layer(530,'lowpass');
      water=layer(2100);
      falls=layer(780,'lowpass');
      insects=layer(5200);
      slide=layer(1050);
      const source=ctx.createOscillator(), gain=ctx.createGain();
      source.type='sine';source.frequency.value=105;
      gain.gain.value=0;
      source.connect(gain).connect(out);source.start();
      hum=value=>gain.gain.setTargetAtTime(value,ctx.currentTime,.12);
    }
    ctx.resume();
  }
  function update(dt,hour,{x,y,z},m,yaw=0){
    if(!ctx) return;
    Object.assign(listener,{x,y,z});listenerYaw=yaw;
    const t=ctx.currentTime,day=hour>=6 && hour<18;
    const bank=Math.max(0,Math.abs(z-riverZ(x))-riverWidth(x),x-20);
    const river=Math.exp(-bank/7);
    wind(.067+.016*Math.sin(t*.83)+.013*Math.sin(t*1.7));
    insects((day ? .003 : .012)*(.65+.35*Math.sin(16*t)));
    water(river*(.084+.009*Math.sin(t*3)));
    falls(.29*Math.exp(-Math.hypot(x-20,z+72)/13));
    slide(.13*m.slide);
    nextCall-=dt;
    if(nextCall<=0){
      if(day) bird(ctx,out);
      nextCall=Math.random()<.32 ? .26 : 1.6+Math.random()*4;
    }
    const index=Math.floor(m.phase/Math.PI+.5);
    const metal=m.climbing || (m.groundY===6.2 && Math.abs(x)<4.9);
    if((index!==lastStep && !m.slide) || (airborne && m.air<.2 && !m.climbing))
      step(ctx,out,m.run,metal);
    airborne=m.air>=.2;
    lastStep=index;
  }
  function latch(event){
    if(!ctx) return;
    const source=ctx.createBufferSource(), gain=ctx.createGain(), filter=ctx.createBiquadFilter();
    source.buffer=burst;
    filter.type='bandpass';
    const [frequency, duration, level]={
      release:[1800,.065,.37], seat:[810,.105,.62],
      pull:[2400,.127,.31], snap:[1200,.079,.68]
    }[event];
    filter.frequency.value=frequency;
    filter.Q.value=4;
    const t=ctx.currentTime;
    if(event==='pull') filter.frequency.exponentialRampToValueAtTime(810,t+duration);
    gain.gain.setValueAtTime(level,t);
    gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    source.connect(filter).connect(gain).connect(out);
    source.start(t,Math.random()*.38,duration);
  }
  function distanceGain(p){
    return 1/(1+(Math.hypot(p.x-listener.x,p.y-listener.y,p.z-listener.z)/12)**2);
  }
  function field(active,p){
    if(ctx) hum(active?.075*distanceGain(p):0);
  }
  function effect(kind,p){
    if(!ctx || ctx.state!=='running') return;
    const level=distanceGain(p);
    if(level<.006) return;
    const output=ctx.createGain(), pan=ctx.createStereoPanner();
    const dx=p.x-listener.x,dz=p.z-listener.z;
    pan.pan.value=Math.max(-.85,Math.min(.85,(dx*Math.cos(listenerYaw)-dz*Math.sin(listenerYaw))/Math.max(3,Math.hypot(dx,dz))));
    output.gain.value=level;
    output.connect(pan).connect(out);
    const t=ctx.currentTime;
    // Every transient has a finite lifetime. Disconnect the whole voice when it ends.
    const voices=[];
    function tone(f0,f1,duration,volume,type='sine'){
      const osc=ctx.createOscillator(), envelope=ctx.createGain();
      osc.type=type;
      osc.frequency.setValueAtTime(f0,t);osc.frequency.exponentialRampToValueAtTime(f1,t+duration);
      envelope.gain.setValueAtTime(.001,t);envelope.gain.linearRampToValueAtTime(volume,t+.008);
      envelope.gain.exponentialRampToValueAtTime(.001,t+duration);
      osc.connect(envelope).connect(output);osc.start(t);osc.stop(t+duration+.01);
      voices.push({osc,envelope});
    }
    function noise(duration,frequency,volume){
      const osc=ctx.createBufferSource(), envelope=ctx.createGain(),filter=ctx.createBiquadFilter();
      osc.buffer=burst;filter.type='lowpass';filter.frequency.value=frequency;
      envelope.gain.setValueAtTime(volume,t);envelope.gain.exponentialRampToValueAtTime(.001,t+duration);
      osc.connect(filter).connect(envelope).connect(output);
      osc.start(t,0,duration);voices.push({osc,envelope,filter});
    }
    if(['enemyShot','turretShot','bossShot'].includes(kind)){
      const turret=kind==='turretShot',boss=kind==='bossShot';
      noise(.18,boss?1800:turret?4200:2900,turret?.7:.6);
      tone(boss?125:turret?225:310,60,.13,boss?.45:.24);
      tone(turret?1700:850,220,.065,.09,'triangle');
    }else if(kind.startsWith('shield')){
      const down=kind==='shieldDown',on=kind==='shieldOn';
      noise(down?.65:.22,2100,down?.42:.18);
      tone(on?170:650,on?820:down?65:180,down?.7:on?.6:.24,.23,'triangle');
      tone(on?255:975,on?1230:down?100:270,down?.65:.3,.11);
    }else if(kind==='pickup'){
      tone(880,1320,.18,.14);tone(1320,1760,.24,.065);
    }else if(kind==='charge'){
      tone(280,680,.46,.075,'triangle');
    }else if(kind==='robotStep' || kind==='tracks'){
      noise(.09,kind==='tracks'?700:1900,.12);
      tone(170,70,.09,.13);
    }else if(kind==='slash'){
      noise(.23,2100,.25);tone(950,230,.16,.09,'triangle');
    }else{
      const down=kind.endsWith('Down');
      noise(down?.5:.09,down?1400:2700,down?.42:.2);
      tone(kind==='deploy'?430:730,down?55:180,down?.6:.13,.16,'triangle');
    }
    let remaining=voices.length;
    for(const voice of voices) voice.osc.onended=()=>{
      voice.osc.disconnect();voice.envelope.disconnect();voice.filter?.disconnect();
      if(!--remaining){output.disconnect();pan.disconnect();}
    };
  }
  return {play,update,latch,effect,field,setVolume,get volume(){return volume;},
    shot:(volume=1)=>{if(ctx) shot(ctx,out,burst,volume);}};
}


function shot(ctx, out, buffer, volume) {
  const t = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = .48*volume;
  const variation=.94+Math.random()*.12;
  master.connect(out);

  // Layer 1: Punchy noise transient (band-passed, fast decay)
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = buffer;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(3200*variation,t);
  bp.frequency.exponentialRampToValueAtTime(550*variation,t+.045);
  bp.Q.value = 0.7;
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(1.23,t);
  nGain.gain.exponentialRampToValueAtTime(.64,t+.009);
  nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  noiseSrc.connect(bp).connect(nGain).connect(master);
  noiseSrc.start(t,Math.random()*.15);

  // Layer 2: Low-frequency thud
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(195*variation, t);
  osc.frequency.exponentialRampToValueAtTime(68, t + .042);
  const oGain = ctx.createGain();
  oGain.gain.setValueAtTime(.52, t);
  oGain.gain.exponentialRampToValueAtTime(0.001, t + .094);
  osc.connect(oGain).connect(master);
  osc.start(t);
  osc.stop(t + 0.25);

  // Layer 3: Diffuse decaying tail (low-passed noise)
  const tailSrc = ctx.createBufferSource();
  tailSrc.buffer = buffer;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(1320*variation,t);
  lp.frequency.exponentialRampToValueAtTime(380,t+.48);
  lp.Q.value = 0.5;
  const tGain = ctx.createGain();
  tGain.gain.setValueAtTime(.92, t);
  tGain.gain.exponentialRampToValueAtTime(.26,t+.1);
  tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
  tailSrc.connect(lp).connect(tGain).connect(master);
  tailSrc.start(t,Math.random()*.09);

  // Short, filtered reflections of the transient, spread across the stereo field.
  for(const [delay,pan,level] of [[.046,-.52,.17],[.084,.62,.11],[.155,-.18,.06]]){
    const tap=ctx.createDelay(.25), damp=ctx.createBiquadFilter();
    const mix=ctx.createGain(), stereo=ctx.createStereoPanner();
    tap.delayTime.value=delay;
    damp.frequency.value=1750;
    stereo.pan.value=pan;
    mix.gain.value=level;
    nGain.connect(tap).connect(damp).connect(stereo).connect(mix).connect(master);
  }

  // Quick stop tail source to avoid unnecessary processing
  tailSrc.stop(t + 0.6);
  noiseSrc.stop(t + 0.15);
}
