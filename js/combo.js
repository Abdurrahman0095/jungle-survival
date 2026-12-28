// A tap queues one follow-up. Holding continues through the whole chain.
export const attacks=[
  {impact:.17, chain:.34, duration:.45},
  {impact:.18, chain:.36, duration:.47},
  {impact:.27, chain:.68, duration:.68}
];

export function createCombo(){
  let stage=-1, time=0, queued=false;
  function reset(){
    stage=-1;
    time=0;
    queued=false;
  }
  function update(dt,press,held){
    if(stage<0){
      if(!press && !held) return false;
      stage=0;
    }else if(press){
      queued=true;
    }
    const {impact,chain,duration}=attacks[stage];
    const before=time;
    time+=Math.min(.1,Math.max(0,dt));
    const hit=before<impact && time>=impact;
    // The active frame always precedes the earliest link by more than one capped frame.
    if(time>=chain && (queued || held)){
      time-=Math.max(before,chain);
      stage=(stage+1)%attacks.length;
      queued=false;
    }else if(time>=duration){
      reset();
    }
    return hit;
  }
  return {update,reset,cancelInput(){queued=false;},
    get stage(){return stage;},get time(){return time;}};
}
