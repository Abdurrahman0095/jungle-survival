import * as THREE from 'three';

export function createField(scene) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle='rgba(255,255,255,.32)';
  ctx.fillRect(0,0,256,256);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2;
  const r = 20, h = r * Math.sqrt(3);
  for (let y = -r; y < 256 + r; y += r * 1.5) {
    for (let x = -r; x < 256 + r; x += h) {
      const cx = x + (Math.floor(y / (r * 1.5)) % 2 ? h / 2 : 0);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI/6;
        ctx.lineTo(cx + r * Math.cos(a), y + r * Math.sin(a));
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.45, 1.3);

  const group = new THREE.Group();
  group.position.set(6.6, 1.6, -22);

  const geo = new THREE.PlaneGeometry(3.7, 3.2);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    color: 0x00aaff,
    transparent: true,
    depthWrite:false, opacity: 0.56,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });
  const plane = new THREE.Mesh(geo, mat);
  group.add(plane);

  const borderGeo = new THREE.EdgesGeometry(geo);
  const borderMat = new THREE.LineBasicMaterial({ color: 0x00ffff, linewidth: 2 });
  const border = new THREE.LineSegments(borderGeo, borderMat);
  group.add(border);

  scene.add(group);

  let prevHp = 100, flash = 0;
  const cBlue = new THREE.Color(0x00aaff), cAmber = new THREE.Color(0xff9900), cWhite = new THREE.Color(0xffffff), curC = new THREE.Color();

  return {
    mesh: group,
    update(hp, dt) {
      if (hp <= 0) { group.visible = false; flash=0; prevHp = hp; return; }
      group.visible = true;
      if (hp < prevHp) flash = 0.3;
      prevHp = hp;
      flash = Math.max(0, flash - dt);

      curC.copy(hp <= 40 ? cAmber : cBlue);
      if (flash > 0) curC.lerp(cWhite, flash * 3.3);

      mat.color.copy(curC);
      borderMat.color.copy(curC);
      texture.offset.y += dt * 0.08;
    }
  };
}
