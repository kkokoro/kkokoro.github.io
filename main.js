import * as THREE from "three";
import {createWorld} from "./world.js";
import {createCameraController} from "./camera.js";
import {createNavigation} from "./navigation.js";
const mount=document.querySelector("#world"),scene=new THREE.Scene();scene.background=new THREE.Color("#e9e3d8");scene.fog=new THREE.Fog("#e9e3d8",18,36);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);camera.position.set(10,8.5,12);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight("#fff5e6","#777568",2.1));const sun=new THREE.DirectionalLight("#fff0d7",3);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const world=createWorld(scene),cameraController=createCameraController(camera,renderer.domElement),nav=createNavigation({camera:cameraController}),raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
function findTarget(o){while(o){if(o.userData?.interactive)return o;o=o.parent;}return null;}
renderer.domElement.addEventListener("pointermove",e=>{const r=renderer.domElement.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-(e.clientY-r.top)/r.height*2+1;});
renderer.domElement.addEventListener("click",()=>{raycaster.setFromCamera(pointer,camera);for(const hit of raycaster.intersectObjects(world.children,true)){const target=findTarget(hit.object);if(target){nav.enter();nav.open(target.userData.interactive);break;}}});
const clock=new THREE.Clock();function animate(time){requestAnimationFrame(animate);world.rotation.y=Math.sin(clock.getElapsedTime()*.12)*.018;world.position.y=Math.sin(clock.getElapsedTime()*.7)*.045;cameraController.update(time);renderer.render(scene,camera);}requestAnimationFrame(animate);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}window.addEventListener("resize",resize);
document.querySelector("#year").textContent=`© ${new Date().getFullYear()} SIDENOTE`;window.addEventListener("load",()=>setTimeout(()=>document.querySelector("#loading-screen").classList.add("done"),850));
