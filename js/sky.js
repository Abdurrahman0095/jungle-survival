// js/sky.js
import * as THREE from 'three';
import {solar} from './solar.js';

export function createSky(scene) {
  const skyGeo = new THREE.SphereGeometry(160, 32, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      day: { value: 0 },
      sunDir: { value: new THREE.Vector3() }
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vNormal;
      uniform float day;
      uniform vec3 sunDir;
      void main() {
        vec3 n = normalize(vNormal);
        float y = smoothstep(-.05,.72,n.y);
        float warm = 4.*day*(1.-day);
        vec3 horizon=mix(vec3(.12,.22,.33), vec3(1.,.96,.79),day);
        vec3 zenith=mix(vec3(.018,.04,.14), vec3(.16,.68,.86),day);
        vec3 color=mix(mix(horizon,vec3(1.,.51,.27),warm),zenith,y);
        float d = dot(n,sunDir);
        float sun = max(d,0.);
        float moon = max(-d,0.);
        float visible = smoothstep(-.05,.05,n.y);
        color += vec3(.65,.45,.16)*pow(sun,22.)*day;
        color += vec3(.16,.23,.50)*pow(moon,22.)*(1.-day);
        color += visible*mix(vec3(1.,.55,.18),vec3(1.),day)*smoothstep(.99925,.99945,sun);
        color += visible*vec3(.83,.91,1.)*smoothstep(.99925,.99945,moon);
        vec3 p=floor(n*300.);
        float star=fract(sin(dot(p,vec3(34.1,77.7,19.4)))*4764.731);
        color += step(.9983,star)*(1.-day)*y;
        gl_FragColor=vec4(color,1.);
      }`
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(0, 10, 0);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 150;
  dirLight.shadow.camera.left = -33;
  dirLight.shadow.camera.right = 33;
  dirLight.shadow.camera.top = 33;
  dirLight.shadow.camera.bottom = -33;
  // Keep the shadow camera perpendicular to the orbit, even directly overhead.
  dirLight.shadow.camera.up.set(.6,0,.8);
  dirLight.shadow.bias = -.00025;
  dirLight.shadow.normalBias = .047;
  scene.add(dirLight,dirLight.target);

  const hemi = new THREE.HemisphereLight(0xfffaff,0x92745d,1.9);
  scene.add(hemi);
  scene.fog = new THREE.FogExp2(0xade0cb,.019);
  const lamps = [-10,-4].map(x=>{
    const light=new THREE.PointLight(x<-6 ? 0xffb534 : 0x45edfb,0,8);
    light.position.set(x,2.4,-7.2);
    scene.add(light);
    return light;
  });
  const beacon = new THREE.PointLight(0xffac47,0,6);
  beacon.position.set(0,3.25,3.42);
  scene.add(beacon);
  const ground=new THREE.Color(0xc0ad8e);
  const dawn=new THREE.Color(0xffad6b), noon=new THREE.Color(0xffedb5);
  const mist=new THREE.Color(0xade1ca), blue=new THREE.Color(0xbde9ff);
  return (hour,camera) => {
    const {x,y,z,day,sunlight,moonlight,warm}=solar(hour);
    skyMat.uniforms.day.value=day;
    const sunDir=skyMat.uniforms.sunDir.value.set(x,y,z);
    skyMesh.position.copy(camera.position);
    scene.fog.color.set(0x16314e).lerp(mist,day).lerp(dawn,warm*.65);
    hemi.color.set(0x689dfa).lerp(blue,day).lerp(dawn,warm*.42);
    hemi.groundColor.set(0x344263).lerp(ground,day);
    hemi.intensity=1.02+day*.55+sunlight*.16;
    // Translate the light and its target together as the player leaves the base.
    const center=dirLight.target.position;
    if(camera.position.z>=-18) center.set(0,0,0);
    else center.set(Math.round(camera.position.x/6)*6,0,Math.round(camera.position.z/6)*6);
    // At the horizon the direct light fades to zero before the moon takes over.
    dirLight.position.copy(center).addScaledVector(sunDir,y>=0 ? 70 : -70);
    scene.fog.density=.019-.005*THREE.MathUtils.smoothstep(-camera.position.z,22,55);
    dirLight.color.set(0x95baff).lerp(noon,day).lerp(dawn,warm);
    dirLight.intensity=3.85*sunlight+.92*moonlight;
    beacon.intensity=2+15*(1-day);
    for(const light of lamps) light.intensity=3+20*(1-day);
  };
}
