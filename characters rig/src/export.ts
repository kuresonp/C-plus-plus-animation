/// <reference types="vite/client" />
import {zipSync,strToU8} from 'fflate'
import source from './character.ts?raw'
import catalog from './catalog.ts?raw'
import type {Person} from './catalog'
import type {Frame,Rig} from './character'
export const motions=['Idle','Walk','Run','Jump','Wave','Dance']
export const faces=['Neutral','Happy','Sad','Angry','Surprised','Wink']
const data=fetch('./rig.wasm').then(r=>r.arrayBuffer())
export const rig=data.then(b=>WebAssembly.instantiate(b)).then(m=>m.instance.exports as unknown as Rig)
export async function download(p:Person,frame:Frame,speed:number){
 const [bytes,cpp,js]=await Promise.all([data,...['rig.cpp','player.js'].map(file=>fetch('./'+file).then(r=>{if(!r.ok)throw Error();return r.text()}))] as const)
 const select=(id:string,options:string[],n:number)=>`<select id="${id}">${options.map((o,i)=>`<option ${i===n?'selected':''}>${o}</option>`).join('')}</select>`
 const html=`<!doctype html><meta charset="utf-8"><title>${p.name}</title><style>body{margin:0;background:#faf9ff}canvas{width:100vw;height:100vh;display:block;cursor:grab;touch-action:none}div{position:fixed;top:10px;left:10px}</style><canvas></canvas><div>${select('motion',motions,frame.action)} ${select('face',faces,frame.face)}</div><script>${js}\nconst canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),frame=${JSON.stringify({...frame,zoom:1,bones:false})};canvas.onpointermove=e=>{if(e.buttons)frame.angle+=e.movementX*.01};WebAssembly.instantiate(Uint8Array.from(atob('${btoa(Array.from(new Uint8Array(bytes),byte=>String.fromCharCode(byte)).join(''))}'),c=>c.charCodeAt(0))).then(({instance})=>{function loop(ms){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;Island.draw(ctx,instance.exports,{...frame,time:ms*${speed}/1000%4,action:motion.selectedIndex,face:face.selectedIndex},${JSON.stringify(p)});requestAnimationFrame(loop)}loop(0)})</script>`
 const zip=zipSync({'rig.cpp':strToU8(cpp),'rig.wasm':new Uint8Array(bytes),'character.ts':strToU8(source),'catalog.ts':strToU8(catalog),[p.name+'.html']:strToU8(html),'character.json':strToU8(JSON.stringify(p))})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([new Uint8Array(zip)],{type:'application/zip'}));a.download=p.name+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
