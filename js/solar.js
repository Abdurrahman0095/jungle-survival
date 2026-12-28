const DAY_SECONDS = 24 * 60;
const SKIP_SECONDS = 5;

export function solar(hour) {
  const angle = (hour - 6) * Math.PI / 12;
  const x = -0.8 * Math.cos(angle);
  const z = 0.6 * Math.cos(angle);
  const y = Math.sin(angle);
  const smoothstep = (a, b, v) => {
    const t = (v - a) / (b - a);
    return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  };
  const day = smoothstep(-0.24, 0.31, y);
  const sunlight = smoothstep(0, .32, y) * (.48 + .52 * y);
  const moonlight = smoothstep(0, .55, -y);
  const warm = 4 * day * (1 - day);
  return { x, y, z, day, sunlight, moonlight, warm };
}
export function createClock(startHour = 9) {
  let hour = startHour;
  let skipping = false;
  let skipProgress = 0;
  let skipStartHour = 0;
  let skipTarget = 0;
  const skip = () => {
    if (skipping) return;
    skipping = true;
    skipProgress = 0;
    skipStartHour = hour % 24;
    const target = (hour >= 6 && hour < 18) ? 22 : 9;
    skipTarget = target >= hour ? target : target + 24;
  };
  const advance = (dt, playing) => {
    if (skipping) {
      skipProgress += dt / SKIP_SECONDS;
      if (skipProgress >= 1 - 1e-10) {
        skipProgress = 1;
        skipping = false;
        hour = skipTarget % 24;
      } else {
        const t = skipProgress * skipProgress * (3 - 2 * skipProgress);
        const interp = skipStartHour + (skipTarget - skipStartHour) * t;
        hour = interp % 24;
      }
    } else if (playing) {
      hour = (hour + dt * 24 / DAY_SECONDS) % 24;
    }
  };
  return {
    get hour() { return hour; },
    get skipping() { return skipping; },
    advance,
    skip
  };
}
