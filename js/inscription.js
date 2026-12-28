import * as THREE from 'three';

export function createInscription(scene,solids){
  const stone=new THREE.Group();
  stone.name='Камень за водопадом';
  stone.position.set(23.7,.05,-72);
  stone.rotation.y=-Math.PI/2;
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=768;
  const c=canvas.getContext('2d');
  c.fillStyle='#74827a';c.fillRect(0,0,1536,768);
  // Fine mineral grain and cracks, drawn locally along with the carved lettering.
  let seed=341;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<22000;i++){
    c.fillStyle=random()>.5?'#ffffff0c':'#18251d14';
    const size=1+random()*5;
    c.fillRect(random()*1536,random()*768,size,size);
  }
  c.strokeStyle='#293e3344';c.lineWidth=2;
  for(let i=0;i<16;i++){
    const x=random()*1536,y=random()*768;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*100,y+22);c.lineTo(x+140,y+random()*90);c.stroke();
  }
  c.font='bold 86px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
  const lines=['За водопадом','никаких секретов нет','можешь возвращаться)'];
  for(let i=0;i<lines.length;i++){
    const y=245+i*125;
    c.fillStyle='#a5afa0';c.fillText(lines[i],770,y+3);
    c.fillStyle='#263a2f';c.fillText(lines[i],768,y);
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  const slab=new THREE.Mesh(new THREE.BoxGeometry(5.8,3.2,.55),
    new THREE.MeshLambertMaterial({color:0x66776b}));
  const face=new THREE.Mesh(new THREE.PlaneGeometry(5.72,3.12),
    new THREE.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.035,roughness:1}));
  face.position.z=.278;
  slab.castShadow=slab.receiveShadow=face.receiveShadow=true;
  stone.add(slab,face);scene.add(stone);
  solids.push({minX:23.425,maxX:23.975,minY:-1.55,maxY:1.65,minZ:-74.9,maxZ:-69.1});
}
