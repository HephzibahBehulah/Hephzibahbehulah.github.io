import * as THREE from './vendor/three.module.min.js';
export const fiveWorlds={title:'The Five Worlds',duration:40,beats:[{start:0,name:'Elektroniker'},{start:8,name:'Trading'},{start:16,name:'AI'},{start:24,name:'Evangelist'},{start:32,name:'Politics'}]};
export function createCinema(host,{genre='scifi',reduced=false}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));host.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#020712');scene.fog=new THREE.FogExp2('#020712',.009);const camera=new THREE.PerspectiveCamera(55,1,.1,500);
 const root=new THREE.Group();scene.add(root);scene.add(new THREE.AmbientLight(0x7799cc,1.3));const sun=new THREE.DirectionalLight(0xa6eaff,3);sun.position.set(20,40,10);scene.add(sun);
 const city=new THREE.Group(),energy=new THREE.Group(),cosmos=new THREE.Group();root.add(city,energy,cosmos);
 const mat=new THREE.MeshStandardMaterial({color:0x10233c,metalness:.7,roughness:.35,emissive:0x062039});
 for(let x=-8;x<=8;x++)for(let z=-6;z<=6;z++){const h=3+((x*x*13+z*z*7+Math.abs(x*z)*3)%23);const m=new THREE.Mesh(new THREE.BoxGeometry(2,h,2),mat);m.position.set(x*5,h/2,z*5);city.add(m);const light=new THREE.Mesh(new THREE.BoxGeometry(.12,h,.12),new THREE.MeshBasicMaterial({color:0x37bfe3}));light.position.copy(m.position).add(new THREE.Vector3(1.02,0,1.02));city.add(light);}
 const ground=new THREE.GridHelper(180,45,0x446b88,0x10263d);city.add(ground);
 for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(8+i*.8,.08,6,80),new THREE.MeshBasicMaterial({color:i%2?0x55eaff:0xf0cd69}));m.rotation.x=Math.PI/2;m.position.y=i*.9;energy.add(m);}
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(5,2),new THREE.MeshStandardMaterial({color:0x553377,emissive:0x6633aa,wireframe:true}));cosmos.add(core);
 for(let i=0;i<5;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(13+i*3,.08,6,100),new THREE.MeshBasicMaterial({color:[0x33eaff,0x99dd77,0xb18aff,0xf5c477,0x8ac0ff][i]}));ring.rotation.set(i*.4,.5+i*.3,0);cosmos.add(ring);}
 const starPositions=[];for(let i=0;i<1300;i++){const a=i*2.399963;const r=50+(i%113);starPositions.push(Math.cos(a)*r,Math.sin(i*1.7)*70,Math.sin(a)*r)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xc9dfff,size:.17})));
 const trading=new THREE.Group(),faith=new THREE.Group(),civic=new THREE.Group();root.add(trading,faith,civic);
 const gold=new THREE.MeshStandardMaterial({color:0xd9b777,emissive:0x221706});
 for(let i=0;i<20;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(2,3+(i*7%19),2),gold);m.position.set((i-10)*3,8,Math.sin(i)*10);trading.add(m);}
 for(const [w,h,y] of [[2,25,12.5],[14,2,17]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,2),gold);m.position.y=y;faith.add(m);}faith.add(new THREE.GridHelper(100,20,0xcfa96f,0x263244));
 for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1.3,18,16),gold);m.position.set((i-4.5)*5,9,0);civic.add(m);}const roof=new THREE.Mesh(new THREE.BoxGeometry(54,3,12),gold);roof.position.y=20;civic.add(roof);civic.add(new THREE.GridHelper(130,26,0x9caec0,0x192a3c));
 let elapsed=0,playing=!reduced,frame,last=performance.now(),disposed=false;
 function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}resize();addEventListener('resize',resize);
 function draw(now){if(disposed)return;const dt=Math.max(0,Math.min((now-last)/1000,.1));last=now;if(playing&&!document.hidden)elapsed=(elapsed+dt)%fiveWorlds.duration;const beat=Math.floor(elapsed/8),t=(elapsed%8)/8;city.visible=false;energy.visible=beat===0;trading.visible=beat===1;cosmos.visible=beat===2;faith.visible=beat===3;civic.visible=beat===4;trading.children.forEach((m,i)=>m.scale.y=.7+Math.sin(elapsed+i)*.3);
 const angle=elapsed*.065;camera.position.set(Math.sin(angle)*85,beat===0?48:30+Math.sin(t*Math.PI)*20,Math.cos(angle)*85);camera.lookAt(0,beat===0?10:4,0);energy.rotation.y=elapsed*.1;cosmos.rotation.y=elapsed*.07;core.rotation.z=elapsed*.1;
 const palettes={scifi:0x020712,electrical:0x051216,science:0x09051c,noir:0x070b12,suspense:0x100710};scene.background.setHex(palettes[genre]||palettes.scifi);scene.fog.color.copy(scene.background);sun.intensity=genre==='suspense'?.8:genre==='noir'?1.1:3;
 renderer.render(scene,camera);host.dataset.time=elapsed.toFixed(2);host.dataset.beat=fiveWorlds.beats[beat].name;host.dataset.camera=camera.position.toArray().map(n=>n.toFixed(2)).join(',');frame=requestAnimationFrame(draw)}frame=requestAnimationFrame(draw);
 return{pause(){playing=false},play(){if(!reduced)playing=true},replay(){elapsed=0;playing=!reduced},genre(value){genre=value},dispose(){disposed=true;cancelAnimationFrame(frame);removeEventListener('resize',resize);scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}});renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();host.removeAttribute('data-time');}};
}
