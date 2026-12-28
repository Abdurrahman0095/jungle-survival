import * as THREE from 'three';

export function createCascade(scene, random) {
    let elapsed = 0;
    const tSeg = 12, zSeg = 16, zStart = -77.5, wZ = 11;
    const pos = [], col = [];
    for (let zi = 0; zi < zSeg; ++zi) {
        const z0 = zStart + zi * wZ / zSeg, z1 = z0 + wZ / zSeg;
        const tint = new THREE.Color([0x4acfdb,0x21aabc,0x95f6fb,0x47d5d9,0x80e5eb][zi%5]);
        const white = new THREE.Color(0xebffff);
        for (let ti = 0; ti < tSeg; ++ti) {
            const t0 = ti / tSeg, t1 = (ti + 1) / tSeg;
            const x0 = 25 - 5 * t0, y0 = 14 - 14.86 * t0 * t0;
            const x1 = 25 - 5 * t1, y1 = 14 - 14.86 * t1 * t1;
            const c00 = tint.clone().lerp(white, t0**4*.85);
            const c10 = tint.clone().lerp(white, t1**4*.85);
            const c01 = c00.clone().multiplyScalar(.91);
            const c11 = c10.clone().multiplyScalar(.91);
            pos.push(x0, y0, z0, x1, y1, z0, x0, y0, z1);
            col.push(...c00.toArray(), ...c10.toArray(), ...c01.toArray());
            pos.push(x1, y1, z0, x1, y1, z1, x0, y0, z1);
            col.push(...c10.toArray(), ...c11.toArray(), ...c01.toArray());
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, fog: true, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(geo, mat));
    const streakCount = 120, streakGeo = new THREE.OctahedronGeometry(1), streakMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, depthWrite:false, fog: true });
    const streakInst = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
    const streakSeeds = [], streakZs = [];
    for (let i = 0; i < streakCount; ++i) {
        const s = random(), z = zStart + random() * wZ;
        streakSeeds.push(s); streakZs.push(z);
    }
    streakInst.instanceMatrix.needsUpdate = true;
    scene.add(streakInst);
    const splashCount = 110, splashGeo = new THREE.DodecahedronGeometry(.35), splashMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, depthWrite:false, fog: true });
    const splashInst = new THREE.InstancedMesh(splashGeo, splashMat, splashCount);
    const splashSeeds = [], splashZs = [];
    for (let i = 0; i < splashCount; ++i) {
        const s = random(), z = -72 + (random() * 2 - 1) * 5.5;
        splashSeeds.push(s); splashZs.push(z);
    }
    splashInst.instanceMatrix.needsUpdate = true;
    scene.add(splashInst);
    const dummy = new THREE.Object3D();
    return function update(dt) {
        elapsed += dt;
        for (let i = 0; i < streakCount; ++i) {
            const t = (elapsed * 0.65 + streakSeeds[i]) % 1;
            const x = 25 - 5 * t, y = 14 - 14.86 * t * t;
            dummy.position.set(x-.08,y+.04,streakZs[i]);
            dummy.rotation.z = -Math.atan2(5,29.72*t);
            dummy.scale.set(.05,.24+t*(.5+streakSeeds[i]),.045+.09*streakSeeds[i]);
            dummy.updateMatrix();
            streakInst.setMatrixAt(i,dummy.matrix);
        }
        streakInst.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < splashCount; ++i) {
            const t = (elapsed + splashSeeds[i] * 10) % 1;
            const spray=i%3===0;
            const y = -.82 + (spray?6.5:.85)*t*(1-t);
            dummy.position.set(20.3-(spray?2.6:4.5)*t,y,splashZs[i]);
            dummy.rotation.z=0;
            const size=spray?.18+.4*t:1.55-t;
            dummy.scale.set(size*1.6,size*(spray?1.4:.54),size);
            dummy.updateMatrix();
            splashInst.setMatrixAt(i,dummy.matrix);
        }
        splashInst.instanceMatrix.needsUpdate = true;
    };
}
