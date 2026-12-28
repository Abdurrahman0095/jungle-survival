import {phaseRate} from './gait.js';
import {leanFraction} from './lean.js';
export function createPlayer(camera, solids = [], spawn = { x: 0, y: 0, z: 0 }, floorAt = () => 0) {
  let x = 0, y = 0, z = 0, vy = 0;
  let yaw = 0, pitch = 0, grounded = false, acc = 0;
  const keys = new Set();
  const R = .29, H = 1.68, FIX = 1 / 120;
  const slideDuration = .65;
  let height = H, eye = H;
  let slideLeft = 0, slideX = 0, slideZ = 0, slidePressed = false;
  let jumpPressed = false,lean=0;

  // Phase follows distance actually covered, so blocked movement makes no footsteps.
  const motion = {
    phase: 0, stride: 0, run: 0, slide: 0, air: 0, eye: H,
    hitX: null, hitZ: null,lean:0,leanX:0,leanZ:0
  };
  const hitX = {}, hitZ = {};

  const ladder = solids.find(s=>s.ladder);
  let autoClimb=0, impact=0, landingAge=1;
  function nearLadder() {
    if(!ladder || !grounded) return false;
    const dx=Math.max(0,ladder.minX-x,x-ladder.maxX);
    const dz=Math.max(0,ladder.minZ-z,z-ladder.maxZ);
    return Math.hypot(dx,dz)<=2 && x<=ladder.maxX+.25 &&
      (Math.abs(y)<.1 || Math.abs(y-ladder.maxY)<.1);
  }

  function clear() {
    autoClimb=0;
    keys.clear();
    jumpPressed = slidePressed = false;
    slideLeft = 0;
    lean=motion.lean=motion.leanX=motion.leanZ=0;
    motion.hitX = motion.hitZ = null;
  }

  function key(code, pressed) {
    if (!pressed) {
      keys.delete(code);
      return;
    }
    if (code==='KeyF' && !motion.climbing && !nearLadder()) return;
    if (keys.has(code)) return;
    if(motion.climbing && (code==='KeyW'||code==='KeyS')) autoClimb=0;
    if (code==='KeyF') {
      motion.climbing = !motion.climbing;
      autoClimb=y>ladder.maxY/2 ? -1 : 1;
      x=ladder.minX-R;
      z=0;
      vy=slideLeft=0;
      grounded=false;
      if(motion.climbing) { yaw=-Math.PI/2; pitch=-.12; }
    }
    if (code === 'Space') jumpPressed = true;
    if ((code === 'ControlLeft' || code === 'ControlRight') &&
        !keys.has('ControlLeft') && !keys.has('ControlRight')) slidePressed = true;
    keys.add(code);
  }

  function overlaps(s, px, py, pz, body = height) {
    return px > s.minX-R && px < s.maxX+R && pz > s.minZ-R && pz < s.maxZ+R && py < s.maxY && py + body > s.minY;
  }

  function syncCamera() {
    motion.groundY = y;
    const { phase, run, slide } = motion;
    const bob = .026 * run * Math.sin(2 * phase);
    const roll = .012 * run * Math.sin(phase);
    const dx=.48*lean*Math.cos(yaw),dz=-.48*lean*Math.sin(yaw);
    const cy=y+eye+bob-.075*Math.abs(lean);
    const safe=leanFraction(x,cy,z,dx,dz,solids,floorAt);
    motion.lean=lean*safe;
    motion.leanX=dx*safe;motion.leanZ=dz*safe;
    camera.position.set(x+motion.leanX,cy,z+motion.leanZ);
    camera.rotation.set(Math.max(-1.56, pitch - slide * .31), yaw, roll-.16*motion.lean, 'YXZ');
  }

  function reset() {
    motion.side=motion.forward=motion.landing=impact=0;
    landingAge=1;
    motion.climbing=false;
    x = spawn.x || 0; z = spawn.z || 0; y = spawn.y ?? floorAt(x,z);
    vy = yaw = pitch = acc = 0;
    grounded = true;
    height = eye = motion.eye = H;
    motion.phase = motion.stride = motion.run = motion.slide = motion.air = 0;
    clear();
    syncCamera();
  }

  function look(dx, dy) {
    yaw -= dx * 0.002;
    pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, pitch - dy * 0.002));
    syncCamera();
  }

  function stepMove() {
    const ctrl = keys.has('ControlLeft') || keys.has('ControlRight');
    const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const lx = keys.has('KeyD') - keys.has('KeyA');
    const lz = keys.has('KeyS') - keys.has('KeyW');
    const len = Math.hypot(lx, lz);
    const dx = (lx * Math.cos(yaw) + lz * Math.sin(yaw)) / (len || 1);
    const dz = (-lx * Math.sin(yaw) + lz * Math.cos(yaw)) / (len || 1);

    // Latch the world direction once. Turning the camera cannot steer a slide.
    if (slidePressed && ctrl && sprint && len && grounded && !slideLeft) {
      slideLeft = slideDuration;
      slideX = dx;
      slideZ = dz;
    }
    slidePressed = false;
    const crouching = ctrl || slideLeft > 0 ||
      (height < H && solids.some(s => overlaps(s, x, y, z, H)));
    height = crouching ? 1 : H;
    eye += Math.max(-5 * FIX, Math.min(5 * FIX, height - eye));

    const speed = crouching ? 2.5 : sprint ? 8 : 5;
    let moveX = dx * speed, moveZ = dz * speed;
    if (slideLeft > 0) {
      const slideSpeed = 3 + 8 * slideLeft / slideDuration;
      moveX = slideX * slideSpeed;
      moveZ = slideZ * slideSpeed;
      slideLeft = Math.max(0, slideLeft - FIX);
    }

    // At 11 m/s each substep covers < .092 m, less than the collider radius.
    // Resolve only the blocked axis to preserve motion tangent to a wall.
    const oldX = x, oldZ = z;
    motion.hitX = motion.hitZ = null;
    x += moveX * FIX;
    for (const s of solids) if (overlaps(s, x, y, z)) {
      x = moveX > 0 ? s.minX - R : s.maxX + R;
      hitX.solid = s;
      hitX.n = Math.sign(moveX);
      motion.hitX = hitX;
    }

    z += moveZ * FIX;
    for (const s of solids) if (overlaps(s, x, y, z)) {
      z = moveZ > 0 ? s.minZ - R : s.maxZ + R;
      hitZ.solid = s;
      hitZ.n = Math.sign(moveZ);
      motion.hitZ = hitZ;
    }
    if (eye > height && solids.some(s => overlaps(s, x, y, z, eye + .08))) eye = height;

    const distance = Math.hypot(x - oldX, z - oldZ);
    const pace = grounded && !slideLeft ? Math.min(1, distance / (speed * FIX)) : 0;
    if (pace) motion.phase += distance * phaseRate(sprint,crouching);
    const blend = 1 - Math.exp(-18 * FIX);
    // Project the resolved displacement into the robot's local frame.
    const step=1/(speed*FIX);
    const across=(-(x-oldX)*Math.cos(yaw)+(z-oldZ)*Math.sin(yaw))*step;
    const ahead=(-(x-oldX)*Math.sin(yaw)-(z-oldZ)*Math.cos(yaw))*step;
    motion.side+=((pace ? across : 0)-motion.side)*blend;
    motion.forward+=((pace ? ahead : 0)-motion.forward)*blend;
    motion.eye = eye;
    motion.stride += (pace - motion.stride) * blend;
    motion.run += ((sprint && !crouching ? pace : 0) - motion.run) * blend;
    motion.slide = Math.max(0, Math.min(1, motion.slide + (slideLeft ? 8 : -7) * FIX));
    motion.air += (Number(!grounded) - motion.air) * blend;
  }

  function update(dt) {
    acc += Math.min(dt, 0.1);
    while (acc + 1e-10 >= FIX) {
      acc -= FIX;
      const target=grounded && !motion.climbing && !slideLeft && !keys.has('ShiftLeft') && !keys.has('ShiftRight')?
        Number(keys.has('KeyE'))-Number(keys.has('KeyQ')):0;
      lean+=(target-lean)*(1-Math.exp(-12*FIX));
      if(motion.climbing){
        const direction=autoClimb || keys.has('KeyW')-keys.has('KeyS');
        y=Math.min(ladder.maxY,Math.max(0,y+direction*2.4*FIX));
        motion.phase+=Math.abs(direction)*FIX*2.4*Math.PI/.34;
        motion.stride=Math.abs(direction);
        impact=motion.side=motion.forward=motion.landing=0;
        motion.slide=motion.run=motion.air=0;
        motion.hitX=motion.hitZ=null;
        motion.eye=eye=height=H;
        jumpPressed=slidePressed=false;
        if((y===ladder.maxY && direction>0) || (y===0 && direction<0)){
          motion.climbing=false;
          grounded=true;
          x=y ? ladder.minX+.48 : ladder.minX-.6;
          pitch=0;
        }
        continue;
      }
      stepMove();
      const wasGrounded = grounded;
      if (jumpPressed && grounded) {
        vy = 8.7;
        slideLeft = 0;
      }
      jumpPressed = false;
      vy -= 20 * FIX;
      const fallSpeed=-vy;
      y += vy * FIX;

      grounded = false;
      // Stay in contact while descending gentle slopes, but retain real jumps.
      const surface = floorAt(x,z);
      if (y <= surface || (vy <= 0 && wasGrounded && y - surface < .23)) {
        y = surface;
        vy = 0;
        grounded = true;
      }

      for (const s of solids) {
        if (overlaps(s, x, y, z)) {
          if (vy < 0) { y = s.maxY; vy = 0; grounded = true; }
          else if (vy > 0) { y = s.minY - height; vy = 0; }
        }
      }
      if(!wasGrounded && grounded){
        impact=Math.min(1,Math.max(0,(fallSpeed-2)/7));
        landingAge=0;
      }
      landingAge+=FIX;
      const t=landingAge/.066;
      motion.landing=t<9 ? impact*t*Math.exp(1-t) : 0;
    }
    syncCamera();
  }

  reset();
  return {
    nearLadder,
    motion,
    update,
    look,
    key,
    clear,
    reset
  };
}
