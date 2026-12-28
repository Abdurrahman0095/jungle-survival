const TRAIL_POINTS = [[-22,6.6],[-32,6.6],[-49,-3],[-60,0],[-84,0],[-105,-14],[-130,0],[-148,9]];

// Helper: Smoothstep function t = t*t*(3-2*t)
function smoothstep(edge0, edge1, x) {
    if (x <= edge0) return 0;
    if (x >= edge1) return 1;
    const t = (x - edge0) / (edge1 - edge0);
    return t * t * (3 - 2 * t);
}

// Helper: Linear interpolation
function lerp(a, b, t) {
    return a + (b - a) * t;
}

// The trail runs north, toward decreasing z.
export function trailX(z) {
    z = Math.max(-148, Math.min(-22, z));
    for (let i = 0; i < TRAIL_POINTS.length - 1; i++) {
        const p = TRAIL_POINTS[i];
        const n = TRAIL_POINTS[i + 1];
        // Reverse condition because z coordinates descend (p > n)
        if (z >= n[0] && z <= p[0]) {
            return lerp(p[1], n[1], 1 - smoothstep(n[0],p[0],z));
        }
    }
    return 0;
}

// River center Z, sinusoidal meanders west for x < -5
export function riverZ(x) {
    if (x >= -5) return -72;
    // Gentle sine wave modulation centered around -72
    return -72 + Math.sin((x+5)*.136)*6*smoothstep(0,14,-x-5);
}

// River half-width
export function riverWidth(x) {
    return 6 + 5 * smoothstep(4, 19, x);
}

// Main terrain logic (handles river channel and hills)
export function elevation(x, z) {
    // Existing base is at y=0 for z >= -22
    if (z >= -22) return 0;

    // Calculate distance metric for terrain blending
    const channelZ = riverZ(x);
    const channelW = riverWidth(x);
    const dist = Math.max(Math.abs(z - channelZ) - channelW, x - 24);

    // The dry shoulders stay level at the two ends of the bridge.
    if (dist <= 2) return lerp(-1.52, 0, smoothstep(-2, 2, dist));
    const hills = 4.1 + Math.sin(.104*x+.06*z)*2.8 + Math.cos(.166*x-.115*z)*1.5
        + Math.sin(z*.26+x*.03)*1.2;
    const west = Math.exp(-((x+36)**2+(z+112)**2)/340)*8;
    const ridge = Math.exp(-((x-9)**2+(z+147)**2)/570)*21;
    const slope = smoothstep(2,12,Math.abs(x-trailX(z)));
    const land = lerp(1.9+.9*Math.cos(z*.105),hills,slope)+west+ridge;
    return land * smoothstep(0,16,-22-z) * smoothstep(4,17,dist);
}

// Floor height (includes bridge)
export function floorAt(x, z) {
    // Bridge logic
    if (Math.abs(x) <= 1.9 && z >= -82 && z <= -62) return 0.18;
    // Default to elevation (handles base, river, hills)
    return elevation(x, z);
}
