import {paintStation,countdown,results,refreshRecord} from './battleUI.js';
export function createUI(canvas, player, nearbyStation, battle, setMode, sound) {
    refreshRecord();
    const volume=document.getElementById('volume');
    const volumeValue=document.getElementById('volumeValue');
    function paintVolume(){
        const percent=Math.round(sound.volume*100);
        volume.value=String(percent);
        volumeValue.textContent=percent?percent+'%':'Выкл.';
        volume.setAttribute('aria-valuetext',percent?percent+'%':'Звук выключен');
    }
    paintVolume();
    volume.addEventListener('input',()=>{
        sound.setVolume(volume.valueAsNumber/100);
        paintVolume();
    });
    const menu = document.getElementById('menu');
    const playBtn = document.getElementById('play');
    const label = document.getElementById('label');
    const exitBtn = document.getElementById('exit');
    const hud = document.getElementById('hud');
    const hint = document.getElementById('hint');
    const station = document.querySelector('#station');
    const closeStation = () => change('play');
    station.querySelector('button').addEventListener('click', closeStation);
    station.addEventListener('cancel', e => { e.preventDefault(); closeStation(); });
    const movementKeys = new Set([
        'KeyF','KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ControlLeft','ControlRight','Space'
    ]);
    let mode = 'menu';
    let hadLock=false;
    const locked = () => document.pointerLockElement === canvas;
    const fallback = () => { hint.hidden = mode !== 'play'; };
    async function change(m) {
        if (mode === m || playBtn.disabled) return;
        if(mode==='station') station.close();
        mode = m;
        document.body.dataset.mode = mode;
        setMode(m);
        menu.hidden = m === 'play' || m === 'station';
        hud.hidden = m !== 'play';
        exitBtn.hidden = m !== 'pause' && m !== 'over';
        document.querySelector('#results').hidden=m!=='over';
        document.querySelector('#controls').hidden=m==='over';
        hint.hidden = true;
        label.textContent = m === 'pause' ? 'Продолжить' : m==='over'?'Ещё раз':'Играть';
        if (m === 'play') {
            try { await canvas.requestPointerLock(); } catch { fallback(); }
        } else {
            hadLock=false;
            if (locked()) document.exitPointerLock();
            player.clear();
        }
    }

    const pause = () => { if (mode === 'play' || mode==='station') change('pause'); };
    document.addEventListener('mousemove', e => {
        if (mode === 'play' && battle.run.hp && (locked() || (!hint.hidden && (e.buttons & 1)))) player.look(e.movementX, e.movementY);
    });
    // Some embedded browsers send a localized key but no physical code.
    const action = e => /^(f|а)$/i.test(e.key) ? 'KeyF' : e.code;
    document.addEventListener('keydown', e => {
        if((mode==='play' || mode==='station') && e.code==='Enter' && battle.run.rest>0){
            e.preventDefault();
            if(!e.repeat && battle.run.skipRest() && mode==='station') closeStation();
            return;
        }
        if (mode === 'station') {
            if (action(e) === 'KeyF' || e.code === 'Escape') {
                e.preventDefault();
                if (!e.repeat) closeStation();
            }
            return;
        }
        if(mode==='play' && !battle.run.hp && e.code!=='Escape') return;
        if(mode==='play' && e.code==='KeyG' && !e.repeat) battle.place();
        if (mode === 'play' && action(e) === 'KeyF' && !e.repeat && nearbyStation() && battle.run.rest>0) {
            e.preventDefault();
            const name = nearbyStation();
            station.dataset.shop = name === 'Магазин';
            document.querySelector('#stationName').textContent = name;
            change('station');
            paintStation(battle);
            station.showModal();
            return;
        }
        if (e.code === 'Escape') return pause();
        if (mode !== 'play') {
            if (e.code === 'Enter' && !e.repeat && !['BUTTON','INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)) change('play');
            return;
        }
        if (!movementKeys.has(action(e))) return;
        e.preventDefault();
        if (!e.repeat) player.key(action(e), true);
    });
    document.addEventListener('keyup', e => {
        if (movementKeys.has(action(e))) player.key(action(e), false);
    });
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    playBtn.addEventListener('click', () => change('play'));
    exitBtn.addEventListener('click', () => change('menu'));
    document.addEventListener('pointerlockchange', () => {
        if (!locked()) { if(hadLock) pause(); }
        else if (mode !== 'play') document.exitPointerLock();
        else hadLock=hint.hidden=true;
    });
    canvas.addEventListener('click',()=>{
        if(mode==='play' && !locked()) canvas.requestPointerLock()?.catch(fallback);
    });
    document.addEventListener('pointerlockerror', fallback);
    return {
        ready() { playBtn.disabled = false; label.textContent = 'Играть'; },
        end(){results(battle.run);change('over');},
        shopTick(){
            countdown(battle.run);
            if(!battle.run.rest) change('play');
        }
    };
}
