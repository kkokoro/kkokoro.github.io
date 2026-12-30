import * as THREE from "three";

export function createCameraController(camera,element){let tx=0,ty=0,cx=0,cy=0,drag=false,lx=0,ly=0,entered=false;let base=new THREE.Vector3(10,8.5,12);const look=new THREE.Vector3(0,.6,0);
element.addEventListener("pointermove",e=>{const r=element.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width*2-1,ny=(e.clientY-r.top)/r.height*2-1;if(!drag){tx=nx*.12;ty=-ny*.07;}else{tx=Math.max(-.48,Math.min(.48,tx-(e.clientX-lx)*.004));ty=Math.max(-.22,Math.min(.2,ty+(e.clientY-ly)*.003));lx=e.clientX;ly=e.clientY;}});
element.addEventListener("pointerdown",e=>{drag=true;lx=e.clientX;ly=e.clientY;element.classList.add("dragging");});window.addEventListener("pointerup",()=>{drag=false;element.classList.remove("dragging");});
function update(time){cx+=(tx-cx)*.035;cy+=(ty-cy)*.035;const t=time*.00015,sway=entered?.12:.04;camera.position.set(base.x+Math.sin(t)*sway+cx*2.5,base.y+cy*2.2,base.z+Math.cos(t*.7)*sway+cx*1.1);camera.lookAt(look);}
function enter(){entered=true;}function focus(key){const p={studio:[8,6,9],journal:[8,6,9],around:[10,7,11],frequency:[7,5.6,10],about:[8,6.4,10] }[key]||[10,8.5,12];base.set(...p);entered=true;}
return{update,enter,focus};}
