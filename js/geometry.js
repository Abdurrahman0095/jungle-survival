import * as THREE from 'three';

export function createGeometry(scene) {
  const solids = [];

  const litPos = [];
  const litCol = [];

  const glowPos = [];
  const glowCol = [];

  const foliagePos = [];
  const foliageCol = [];

  const dummyMatrix = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyEuler = new THREE.Euler();
  const dummyScale = new THREE.Vector3();
  const dummyColor = new THREE.Color();
  const vec = new THREE.Vector3();

  const baseBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const baseRock = new THREE.DodecahedronGeometry(1, 0);

  function appendGeometry(geo, matrix, hexColor, targetPos, targetCol) {
    dummyColor.set(hexColor);
    const cr = dummyColor.r, cg = dummyColor.g, cb = dummyColor.b;
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      vec.fromBufferAttribute(posAttr, i).applyMatrix4(matrix);
      targetPos.push(vec.x, vec.y, vec.z);
      targetCol.push(cr, cg, cb);
    }
  }

  function solid(x, y, z, w, h, d) {
    solids.push({
      minX: x - w / 2, maxX: x + w / 2,
      minY: y - h / 2, maxY: y + h / 2,
      minZ: z - d / 2, maxZ: z + d / 2
    });
  }

  function box(x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0, glow = false) {
    dummyEuler.set(rx, ry, rz, 'XYZ');
    dummyQuat.setFromEuler(dummyEuler);
    dummyPos.set(x, y, z);
    dummyScale.set(w, h, d);
    dummyMatrix.compose(dummyPos, dummyQuat, dummyScale);

    appendGeometry(
      baseBox,
      dummyMatrix,
      color,
      glow ? glowPos : litPos,
      glow ? glowCol : litCol
    );
  }

  function cylinder(x, y, z, rt, rb, h, sides, color, rx = 0, ry = 0, rz = 0) {
    const cylGeo = new THREE.CylinderGeometry(rt, rb, h, sides, 1, false).toNonIndexed();
    dummyEuler.set(rx, ry, rz, 'XYZ');
    dummyQuat.setFromEuler(dummyEuler);
    dummyPos.set(x, y, z);
    dummyScale.set(1, 1, 1);
    dummyMatrix.compose(dummyPos, dummyQuat, dummyScale);

    appendGeometry(cylGeo, dummyMatrix, color, litPos, litCol);
    cylGeo.dispose();
  }

  function rock(x, y, z, w, h, d, color, ry = 0) {
    dummyEuler.set(0, ry, 0, 'XYZ');
    dummyQuat.setFromEuler(dummyEuler);
    dummyPos.set(x, y, z);
    dummyScale.set(w, h, d);
    dummyMatrix.compose(dummyPos, dummyQuat, dummyScale);

    appendGeometry(baseRock, dummyMatrix, color, litPos, litCol);
  }

  function tri(a, b, c, color, glow = false) {
    dummyColor.set(color);
    const cr = dummyColor.r, cg = dummyColor.g, cb = dummyColor.b;
    const targetPos = glow ? glowPos : foliagePos;
    const targetCol = glow ? glowCol : foliageCol;

    targetPos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    targetCol.push(cr, cg, cb, cr, cg, cb, cr, cg, cb);
  }

  function sign(text, x, y, z, width, height, background, foreground) {
    const canvas = document.createElement('canvas');
    const aspect = width / height;
    canvas.width = 512;
    canvas.height = Math.max(1, Math.round(512 / aspect));
    const ctx = canvas.getContext('2d');

    const isTransparent = background === 'transparent';
    if (!isTransparent) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    ctx.fillStyle = foreground;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 100px "Arial Black", sans-serif';

    const textWidth = ctx.measureText(text).width || 1;
    const pad = 0.9;
    const scaleX = (canvas.width * pad) / textWidth;
    const scaleY = (canvas.height * pad) / 100;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(scaleX, scaleY);
    ctx.fillText(text, 0, 0);
    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;

    const geo = new THREE.PlaneGeometry(width, height);
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: isTransparent,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
  }

  function buildBatch(positions, colors, material) {
    if (positions.length === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    positions.length = colors.length = 0;
    const mesh = new THREE.Mesh(geo, material);
    if (material.type === 'MeshLambertMaterial') {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    scene.add(mesh);
  }

  // Flush one spatial chunk at a time for camera and shadow frustum culling.
  function finish() {
    buildBatch(
      litPos,
      litCol,
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        side: THREE.DoubleSide
      })
    );

    buildBatch(
      foliagePos,
      foliageCol,
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        side: THREE.DoubleSide
      })
    );

    buildBatch(
      glowPos,
      glowCol,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.DoubleSide
      })
    );


  }

  return { box, sign, solid, solids, tri, cylinder, rock, finish };
}
