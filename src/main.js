import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id), scene=new THREE.Scene();
scene.background=new THREE.Color(0x9fc4d0);scene.fog=new THREE.Fog(0x9fc4d0,180,700);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1200);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;$('game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe3f2ff,0x586247,2));const sun=new THREE.DirectionalLight(0xffedcf,2);sun.position.set(-90,140,60);scene.add(sun);
const material=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),material(0x72866b));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;scene.add(ground);
const roadMat=material(0x343a3d);function road(a,b,w=7){let dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<1)return;let m=new THREE.Mesh(new THREE.BoxGeometry(w,.1,len),roadMat);m.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);m.rotation.y=Math.atan2(dx,dz);scene.add(m)}
// Small local street grid is a playable fallback; OSM is an optional background layer.
for(let z=-300;z<=300;z+=75)road({x:-350,z},{x:350,z},8);for(let x=-300;x<=300;x+=75)road({x,z:-350},{x,z:350},8);
const loader=new GLTFLoader(), cache=new Map(), BASE='https://raw.githubusercontent.com/PandhuWibowo/asia-3d-assets/main/assets/';
const assets={
 angkot:BASE+'vehicles/angkot/angkot_lod1.glb',
 becak:BASE+'vehicles/becak/becak_lod2.glb',
 bus:BASE+'vehicles/city_bus/city_bus_lod2.glb',
 motor:BASE+'vehicles/underbone_motorcycle/underbone_motorcycle_lod2.glb',
 shop:BASE+'buildings/shophouse/shophouse_lod2.glb',
 house:BASE+'buildings/kampung_house/kampung_house_lod2.glb',
 mosque:BASE+'buildings/small_mosque/small_mosque_lod1.glb',
 market:BASE+'buildings/market_stall/market_stall_lod2.glb',
 person:BASE+'characters/batak_toba_man/batak_toba_man.glb',
 woman:BASE+'characters/batak_toba_woman/batak_toba_woman.glb',
 melayu:BASE+'characters/melayu_man/melayu_man.glb'
};
function loadModel(key){if(cache.has(key))return cache.get(key);const p=new Promise((resolve,reject)=>loader.load(assets[key],g=>resolve(g.scene),undefined,reject));cache.set(key,p);return p}
function place(model,x,z,scale=1,rot=0){const o=model.clone(true);o.position.set(x,0,z);o.scale.setScalar(scale);o.rotation.y=rot;scene.add(o);return o}
let van=null, speed=0, heading=0, money=0, fuel=100, passengerCount=0;const held={};
function hold(id,k){let el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();held[k]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(v=>el.addEventListener(v,()=>held[k]=false))}
hold('gas','gas');hold('brake','brake');hold('left','left');hold('right','right');
async function addAssets(){
 const status=$('loadmsg');let done=0,total=11;
 const add=async(key,positions)=>{try{const m=await loadModel(key);positions.forEach(p=>place(m,...p));}catch(e){console.warn('Asset gagal',key,e)}finally{done++;status.textContent=`Memuat aset 3D ${done}/${total}…`}};
 // player angkot model; fallback visible if remote model cannot load
 try{const m=await loadModel('angkot');van=place(m,0,0,1,0)}catch(e){console.warn(e);van=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2,1.7,4),material(0x168b4b));body.position.y=.9;van.add(body);scene.add(van)}
 done++;status.textContent=`Memuat aset 3D ${done}/${total}…`;
 await Promise.all([
 add('shop',[[-18,-18,1,0],[18,18,1,Math.PI],[38,-18,1,0],[-38,18,1,Math.PI]]),
 add('house',[[-28,-42,1,0],[28,42,1,Math.PI],[50,45,1,0]]),
 add('mosque',[[60,-65,1,0]]),
 add('market',[[-65,60,1,0],[65,60,1,Math.PI]]),
 add('bus',[[95,5,.8,Math.PI/2]]),
 add('becak',[[-85,-10,1,0]]),
 add('motor',[[85,-38,1,Math.PI]]),
 add('person',[[-8,12,1,0],[8,-12,1,Math.PI]]),
 add('woman',[[14,30,1,0]]),
 add('melayu',[[-18,34,1,Math.PI]])
 ]);
 $('status').textContent='Aset 3D siap · jelajahi area latihan Medan';
}
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min((t-last)/1000,.04);last=t;
 if(held.gas&&fuel>0)speed=Math.min(22,speed+7*dt);else speed=Math.max(0,speed-(held.brake?18:3.5)*dt);
 if(held.brake)speed=Math.max(0,speed-9*dt);fuel=Math.max(0,fuel-speed*dt*.003);
 const steer=(held.left?1:0)-(held.right?1:0);heading+=steer*dt*(.65+speed*.04);if(van){van.rotation.y=heading;van.position.x+=Math.sin(heading)*speed*dt;van.position.z+=Math.cos(heading)*speed*dt;
 const target=new THREE.Vector3(van.position.x-Math.sin(heading)*9,5.5,van.position.z-Math.cos(heading)*9);camera.position.lerp(target,.13);camera.lookAt(van.position.x,1.2,van.position.z)}
 $('speed').textContent=Math.round(speed*3.6);$('money').textContent=money.toLocaleString('id-ID');renderer.render(scene,camera)}
$('pickup').onclick=()=>{if(speed<1.2){passengerCount++;money+=5000;$('status').textContent=`Penumpang ${passengerCount} naik · +Rp5.000`}else $('status').textContent='Berhenti untuk menaikkan penumpang'};
$('mission').onclick=()=>{$('area').textContent='TRAYEK MEDAN KOTA';$('status').textContent='Misi aktif: antar penumpang ke tujuan berikutnya'};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
requestAnimationFrame(frame);
addAssets().finally(()=>{const l=$('loading');l.style.opacity='0';setTimeout(()=>l.remove(),400)});
