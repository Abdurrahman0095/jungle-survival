export const waveSize=wave=>wave<=4?wave+2:wave<=10?6+2*(wave-4):18+3*(wave-10);
export const powerCost=damage=>35+25*(damage-1);
export const armorCost=maxHp=>25+15*Math.round((maxHp-100)/25);
export function towerRepairQuote(hp){
  const heal=hp>0?Math.max(0,Math.min(200,1000-hp)):0;
  return {heal,cost:Math.ceil(heal/8)};
}
export const killReward=kind=>kind==='boss'?{score:1000,coins:60,scrap:40}:{score:100,coins:6,scrap:4};

export function createRun() {
  const initial = {
    wave: 1,
    remaining: waveSize(1),
    hp: 100,
    maxHp: 100,
    towerHp: 1000,
    towerFlash: 0,
    respawn: 0,
    score: 0,
    coins: 0,
    scrap: 0,
    damage: 1,
    stock: 0,
    rest: 0,
    flash: 0
  };

  const state = {...initial,
    reset() { Object.assign(state, initial); },
    kill(kind) {
      const reward=killReward(kind);
      state.score += reward.score;
      state.coins += reward.coins;
      state.scrap += reward.scrap;
    },
    skipRest(){
      if(state.rest<=0 || !state.hp || !state.towerHp) return false;
      state.rest=0;
      state.wave++;
      state.remaining=waveSize(state.wave);
      return true;
    },

    hurt(n) {
      if(!state.hp || !state.towerHp) return;
      state.hp = Math.max(0, state.hp - n);
      state.flash = 0.5;
      if(!state.hp) state.respawn=5;
    },
    damageTower(n) {
      state.towerHp=Math.max(0,state.towerHp-n);
      state.towerFlash=.6;
      if(!state.towerHp) state.respawn=0;
    },

    tick(dt, alive) {
      if(!state.towerHp) return;
      const step = Math.min(dt, 0.1);
      state.towerFlash=Math.max(0,state.towerFlash-step);
      if(state.respawn>0){
        state.respawn-=step;
        if(state.respawn<1e-8){
          state.respawn=0;
          state.hp=state.maxHp;
        }
      }
      if (state.flash > 0) {
        state.flash = Math.max(0, state.flash - step);
      }
      if (state.rest === 0 && state.remaining === 0 && alive === 0) {
        state.rest = 90;
      } else if (state.rest > 0) {
        state.rest = Math.max(0, state.rest - step);
        if (state.rest < 1e-8) {
          state.rest = 0;
          state.wave++;
          state.remaining = waveSize(state.wave);
        }
      }
    },

    buy(key, count, shield) {
      if (state.rest <= 0 || state.hp <= 0 || !state.towerHp) return false;

      switch (key) {
        case 'gun':
          if (count === undefined) return false;
          if (state.coins < 85 || count + state.stock >= 4) return false;
          state.coins -= 85;
          state.stock += 1;
          return true;
        case 'shield':
          if (state.coins < 50 || shield !== false) return false;
          state.coins -= 50;
          return true;
        case 'power':
          if (state.scrap < powerCost(state.damage)) return false;
          state.scrap -= powerCost(state.damage);
          state.damage += 1;
          return true;
        case 'armor':
          if (state.scrap < armorCost(state.maxHp)) return false;
          state.scrap -= armorCost(state.maxHp);
          state.maxHp += 25;
          state.hp += 25;
          return true;
        case 'repair':
          if (state.scrap < 10 || state.hp >= state.maxHp) return false;
          state.scrap -= 10;
          state.hp = Math.min(state.maxHp, state.hp + 50);
          return true;
        case 'towerRepair': {
          const {heal,cost}=towerRepairQuote(state.towerHp);
          if(!heal || state.scrap<cost)return false;
          state.scrap-=cost;
          state.towerHp+=heal;
          state.towerFlash=0;
          return true;
        }
        default:
          return false;
      }
    }
  };

  return state;
}
