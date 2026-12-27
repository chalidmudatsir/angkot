import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const $=id=>document.getElementById(id);
const loading=$('loading');
function dismissLoading(msg){if(msg)$('loadmsg').textContent=msg;loading.style.opacity='0';setTimeout(()=>loading.remove(),400)}
function showFatal(err){$('fatal').hidden=false;$('fatalmsg').textContent=String(err?.message||err||'Kesalahan tidak diketahui');dismissLoading('Tidak dapat memulai game.');}
window.addEventListener('error',e=>showFatal(e.message));
window.addEventListener('unhandledrejection',e=>showFatal(e.reason));

try {
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc4d0);scene.fog=new THREE.Fog(0x9fc4d0,180,850);
 const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1800);
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;$('game').appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xd8edff,0x536047,2));
 const sun=new THREE.DirectionalLight(0xffedcf,2.2);sun.position.set(-120,180,80);scene.add(sun);
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9});
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(2600,2600),mat(0x71866b));ground.rotation.x=-Math.PI/2;ground.position.y=-.16;scene.add(ground);
 const roadMat=mat(0x343a3d);
 function road(a,b,w=7){const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.5)return;const m=new THREE.Mesh(new THREE.BoxGeometry(w,.12,len),roadMat);m.position.set((a.x+b.x)/2,.0,(a.z+b.z)/2);m.rotation.y=Math.atan2(dx,dz);scene.add(m)}
 function box(parent,w,h,d,color,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);parent.add(m);return m}
 const van=new THREE.Group();scene.add(van);
 box(van,2.05,.8,4.25,0x168b4b,0,.85,0);box(van,1.95,.9,2.25,0x21a65c,0,1.55,-.35);
 box(van,1.7,.55,1.1,0x153d32,0,1.6,-1.0);
 for(const x of [-1.04,1.04])for(const z of [-1.35,1.35]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(0x151515));wh.rotation.z=Math.PI/2;wh.position.set(x,.42,z);van.add(wh)}
 const wind=new THREE.Mesh(new THREE.BoxGeometry(1.45,.52,.04),new THREE.MeshStandardMaterial({color:0x9dc7cf,roughness:.25}));wind.position.set(0,1.72,1.79);van.add(wind);
 // Generate playable city immediately; map download is optional and cannot block game startup.
 function fallback(){for(let z=-360;z<=360;z+=90)road({x:-420,z},{x:420,z},8);for(let x=-360;x<=360;x+=90)road({x,z:-420},{x,z:420},8)}
 function buildings(){for(let i=0;i<95;i++){const x=(Math.random()-.5)*650,z=(Math.random()-.5)*650;if(Math.abs(x)<18||Math.abs(z)<18)continue;const w=8+Math.random()*15,h=7+Math.random()*24,d=8+Math.random()*14;const colors=[0xc7b79a,0xd6c9ae,0x9eaa9d,0xb8a38b,0xd5d0bd];const b=new THREE.Group();box(b,w,h,d,colors[i%colors.length],0,h/2,0);box(b,w*.92,.5,d*.92,0x654b3b,0,h+.2,0);b.position.set(x,0,z);scene.add(b)}}
 fallback();buildings();
 let speed=0,fuel=100,money=0,passengers=0,heading=0;const held={};
 function bind(id,key){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();held[key]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>held[key]=false))}
 bind('gas','gas');bind('brake','brake');bind('left','left');bind('right','right');
 let mapStatus='Area latihan lokal';const origin={lat:3.5952,lon:98.6722};
 function project(lat,lon){return{x:(lon-origin.lon)*111320*Math.cos(origin.lat*Math.PI/180),z:-(lat-origin.lat)*110540}}
 async function loadOSM(){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),9000);
  try{const q='[out:json][timeout:8];(way["highway"](3.585,98.660,3.610,98.690););out geom;';
   const res=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:q,signal:controller.signal});
   if(!res.ok)throw Error('Peta OSM: HTTP '+res.status);const data=await res.json();let count=0;
   for(const el of data.elements||[]){if(!el.geometry||el.geometry.length<2)continue;for(let i=1;i<el.geometry.length;i++){const a=project(el.geometry[i-1].lat,el.geometry[i-1].lon),b=project(el.geometry[i].lat,el.geometry[i].lon);if(Math.abs(a.x)>450||Math.abs(a.z)>450||Math.abs(b.x)>450||Math.abs(b.z)>450)continue;road(a,b,el.tags?.highway==='primary'?10:el.tags?.highway==='secondary'?8:6);count++}}
   if(count){mapStatus=`Jalan OSM dimuat (${count} segmen)`;$('notice').textContent=mapStatus}else throw Error('Data jalan kosong');
  }catch(e){mapStatus='Area latihan aktif · peta OSM tidak tersedia';$('notice').textContent=mapStatus}
  finally{clearTimeout(timer)}
 }
 // Render loop starts before remote map request.
 let last=performance.now();
 function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-last)/1000,.04);last=t;
  if(held.gas&&fuel>0)speed=Math.min(32,speed+11*dt);else speed=Math.max(0,speed-(held.brake?25:5)*dt);
  if(held.brake)speed=Math.max(0,speed-12*dt);if(speed>0)fuel=Math.max(0,fuel-.018*dt*speed);
  const steer=(held.left?1:0)-(held.right?1:0);heading+=steer*dt*(.7+speed*.035);van.rotation.y=heading;
  van.position.x+=Math.sin(heading)*speed*dt;van.position.z+=Math.cos(heading)*speed*dt;
  const target=new THREE.Vector3(van.position.x-Math.sin(heading)*10,6.5,van.position.z-Math.cos(heading)*10);camera.position.lerp(target,.12);camera.lookAt(van.position.x,1.3,van.position.z);
  $('speed').textContent=Math.round(speed*3.6);$('fuel').textContent=Math.round(fuel)+'%';$('money').textContent=money.toLocaleString('id-ID');renderer.render(scene,camera)}
 $('pickup').onclick=()=>{if(speed<1.5){passengers=Math.min(8,passengers+1);money+=5000;$('objective').textContent=`Penumpang: ${passengers} · +Rp5.000`;$('notice').textContent='Penumpang naik! Lanjutkan perjalanan.'}else $('notice').textContent='Berhenti dulu untuk menaikkan penumpang.'};
 $('routebtn').onclick=()=>{$('route').textContent='TRAYEK MEDAN KOTA';$('objective').textContent='Misi: antar penumpang ke tujuan';$('notice').textContent='Jelajahi area kota dan lanjutkan perjalanan.'};
 $('reset').onclick=()=>{van.position.set(0,0,0);speed=0;heading=0};
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
 animate(performance.now());dismissLoading('Dunia latihan siap dimainkan.');
 // Load a small real-world road sample in background, with a hard timeout.
 loadOSM();
} catch(err){showFatal(err)}
