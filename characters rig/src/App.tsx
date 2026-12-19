import {useState,useEffect,useRef} from 'react'
import {Box,Layers,Check,ChevronDown,CircleHelp,Download,Expand,Minimize,Plus,Minus,Scan,Play,Pause,SkipBack,SkipForward,Repeat2,X,Bone,Search,Heart,PanelLeftClose,PanelLeftOpen,Smile,Rotate3d,Users,LoaderCircle,SlidersHorizontal} from 'lucide-react'
import {draw,type Rig} from './character'
import {people,categories,type Person} from './catalog'
import {rig,download,motions,faces} from './export'
const views=['3/4 View','Front View','Left View','Right View','Back View']
const angles=[.46,0,-Math.PI/2,Math.PI/2,Math.PI]
const shades=['#ede9ff','#fbe7d5','#dfeefe','#d9f4ed','#fbe8d3','#e4eafa','#fbe1eb','#e1efea','#e1e9fc','#fee8d6']
function Portrait({p,model}:{p:Person,model:Rig}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{const c=ref.current!;const io=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;io.disconnect();draw(c.getContext('2d')!,model,{time:0,action:0,angle:.41,face:0,bones:false,zoom:1},p,true)});io.observe(c);return()=>io.disconnect()},[p,model])
 return <canvas ref={ref} width={360} height={300}/>
}
function Motion({i}:{i:number}){
 const paths=['M12 7V14L8 22M12 14L16 22M5 9H19','M13 7L11 14L16 17V22M11 14L6 21M5 13L8 9L13 7L16 12H20','M15 7L10 14L16 16L14 22M10 14L7 18L2 16M7 10L10 7H15L17 12L22 10','M12 8V14L7 18L3 15M12 14L17 18L21 15M4 4L8 9H16L20 4','M11 8V14L8 22M11 14L15 22M5 15L7 9H15L19 4M20 1L22 3','M13 8L10 14L15 17L19 14M10 14L7 22M4 5L7 10L13 8L18 9L20 5']
 return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx={[12,14,17,12,11,13][i]} cy="3.5" r="2" fill="currentColor" stroke="none"/><path d={paths[i]}/></svg>
}
function Menu({options,value,pick,label}:{options:string[],value:string,pick:(i:number)=>void,label:string}){
 return <><span>{value}</span><ChevronDown size={15}/><select aria-label={label} value={value} onChange={e=>pick(options.indexOf(e.target.value))}>{!options.includes(value)&&<option disabled>{value}</option>}{options.map(o=><option key={o}>{o}</option>)}</select></>
}
export default function App(){
 const [model,setModel]=useState<Rig>(),[p,choose]=useState(people[0]),[query,search]=useState(''),[group,filter]=useState(0),[favOnly,showFav]=useState(false)
 const [fav,save]=useState<number[]>(()=>JSON.parse(localStorage.rigFavorites||'[]'))
 const [open,toggle]=useState(innerWidth>760),[full,expand]=useState(false),[help,info]=useState(false),[error,fail]=useState(''),[busy,working]=useState(false)
 const [action,act]=useState(0),[face,express]=useState(0),[speed,rate]=useState(1),[playing,play]=useState(true),[loop,repeat]=useState(true),[angle,turn]=useState(.46),[zoom,scale]=useState(100),[bones,show]=useState(false),[seconds,tick]=useState(0)
 const canvas=useRef<HTMLCanvasElement>(null),time=useRef(0),drag=useRef<number|null>(null),slider=useRef<HTMLInputElement>(null)
 const currentAngle=useRef(angle);currentAngle.current=angle
 const visible=people.filter(v=>(!group||v.group===categories[group])&&(!favOnly||fav.includes(v.id))&&(v.name+' '+(v.style.includes('kid')?'child':'')).toLowerCase().includes(query.trim().toLowerCase()))
 const frame={time:time.current,action,face,angle,bones,zoom:zoom/100}
 function seek(t:number){time.current=t;tick(Math.floor(t))}
 function togglePlay(){if(time.current>=4)seek(0);play(v=>!v)}
 function favorite(id:number){const next=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];save(next);localStorage.rigFavorites=JSON.stringify(next)}
 function resize(delta:number){scale(v=>Math.min(200,Math.max(40,v+delta)))}
 useEffect(()=>{rig.then(setModel).catch(()=>fail('Could not load the rig. Please refresh.'))},[])
 useEffect(()=>{
 const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){info(false);expand(false);if(innerWidth<=760)toggle(false)}if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLButtonElement)return;if(e.code==='Space'){e.preventDefault();togglePlay()}}
 window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[])
 useEffect(()=>{
 if(!model)return
 const c=canvas.current!,ctx=c.getContext('2d')!;let last=performance.now(),id=0
 const render=(now:number)=>{
 if(playing){const t=time.current+Math.max(0,Math.min(.1,(now-last)/1000))*speed;if(t>=4&&!loop){play(false);seek(4)}else seek(t%4)}
 last=now
 const w=Math.round(c.clientWidth*devicePixelRatio),h=Math.round(c.clientHeight*devicePixelRatio)
 if(w&&h){if(c.width!==w||c.height!==h){c.width=w;c.height=h}draw(ctx,model,{...frame,angle:currentAngle.current,time:time.current},p)}
 if(slider.current){slider.current.value=String(time.current);slider.current.style.setProperty('--pct',time.current*25+'%')}
 id=requestAnimationFrame(render)}
 id=requestAnimationFrame(render);return()=>cancelAnimationFrame(id)
 },[model,playing,loop,speed,p,action,face,zoom,bones])
 async function exportRig(){working(true);try{await download(p,frame,speed)}catch{fail('The export could not be created. Please try again.')}finally{working(false)}}
 const sidebar=open&&!full
 return <div className={'app '+(full?'focus':'')}>
 {!full&&<header><div className="brand"><i><Layers size={23} strokeWidth={2.4}/></i>Rig Studio</div><div className="current"><span>/</span>{p.name}<button title={fav.includes(p.id)?'Remove favorite':'Add favorite'} onClick={()=>favorite(p.id)}><Heart size={17} className={fav.includes(p.id)?'saved':''}/></button></div><div className="grow"/><button className="help" onClick={()=>info(true)} title="Help"><CircleHelp size={19}/><span>Help</span></button><button className="primary" disabled={busy||!model} onClick={exportRig}>{busy?<LoaderCircle className="animate-spin"/>:<Download size={17}/>}Export Rig</button></header>}
 <main>{sidebar&&<><div className="shade" onClick={()=>toggle(false)}/><aside>
 <div className="filters"><div className="heading">Characters <b>{people.length}</b><div className="grow"/><button title="Close library" onClick={()=>toggle(false)}><PanelLeftClose/></button></div>
 <label className="search"><Search size={17}/><input placeholder="Search characters..." value={query} onChange={e=>search(e.target.value)}/>{query&&<button title="Clear search" onClick={()=>search('')}><X size={15}/></button>}</label>
 <div className="row"><div className="control category"><SlidersHorizontal size={16}/><Menu options={categories} label="Category" value={categories[group]} pick={filter}/></div><button title="Favorites only" className={'control '+(favOnly?'active':'')} onClick={()=>showFav(!favOnly)}><Heart size={17} fill={favOnly?'currentColor':'none'}/></button></div></div>
 <div className="scroll" key={query+group+favOnly}><div className="cards">{visible.map(v=><div className="entry" key={v.id}><button className={'card '+(v===p?'chosen':'')} onClick={()=>{choose(v);seek(0);if(innerWidth<=760)toggle(false)}}><div className="portrait" style={{background:shades[v.id%10]}}>{model&&<Portrait model={model} p={v}/>}{v===p&&<i><Check size={13} strokeWidth={3}/></i>}</div>{v.name}</button><button title={fav.includes(v.id)?'Remove favorite':'Add favorite'} className={'star '+(fav.includes(v.id)?'saved':'')} onClick={()=>favorite(v.id)}><Heart size={14}/></button></div>)}</div>{!visible.length&&<div className="empty"><Users/>No characters found<button onClick={()=>{search('');filter(0);showFav(false)}}>Clear filters</button></div>}</div>
 </aside></>}
 <section className="workspace"><div className="stage"><canvas ref={canvas} aria-label={p.name+' animated preview'} onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current!==null){const d=e.clientX-drag.current;drag.current=e.clientX;turn(a=>a+d*.012)}}} onLostPointerCapture={()=>drag.current=null} onWheel={e=>resize(e.deltaY>0?-5:5)}/>
 <div className="tl tools">{!open&&!full&&<button title="Open characters" className="control" onClick={()=>toggle(true)}><PanelLeftOpen/></button>}<div className="control"><Box size={17}/><Menu label="View" options={views} value={views[angles.indexOf(angle)]||'Custom View'} pick={i=>turn(angles[i])}/></div></div>
 <div className="tr tools"><button title="Toggle skeleton" className={'control '+(bones?'active':'')} onClick={()=>show(!bones)}><Bone size={17}/><span>{bones?'Hide rig':'Show rig'}</span></button><button title={full?'Exit focus':'Expand view'} className="control" onClick={()=>expand(!full)}>{full?<Minimize/>:<Expand/>}</button></div>
 <div className="bl tools"><Rotate3d size={18}/>Drag to rotate</div><div className="br tools"><div className="control zoom"><button title="Zoom out" onClick={()=>resize(-10)}><Minus size={16}/></button>{zoom}%<button title="Zoom in" onClick={()=>resize(10)}><Plus size={16}/></button></div><button className="control" title="Reset view" onClick={()=>{turn(.46);scale(100)}}><Scan/></button></div></div>
 <footer><div className="motionRow"><div className="motions">{motions.map((m,i)=><button key={m} className={action===i?'active':''} onClick={()=>{act(i);seek(0);play(true)}}><Motion i={i}/>{m}</button>)}</div><div className="grow"/><div className="control expression"><Smile/><Menu label="Expression" options={faces} value={faces[face]} pick={express}/></div></div>
 <div className="timeline"><button title="Start" onClick={()=>seek(0)}><SkipBack fill="currentColor"/></button><button className="play" onClick={togglePlay} title={playing?'Pause':'Play'}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button><button title="End" onClick={()=>{play(false);seek(4)}}><SkipForward fill="currentColor"/></button><span>0:0{seconds}</span><input aria-label="Animation time" ref={slider} type="range" min="0" max="4" step="0.001" defaultValue="0" onChange={e=>{play(false);seek(+e.target.value)}}/><span>0:04</span><button className={loop?'loop':''} title="Loop" onClick={()=>repeat(!loop)}><Repeat2 size={21}/></button><div className="control speed"><Menu label="Speed" options={['0.25x','0.5x','1x','1.5x','2x']} value={speed+'x'} pick={i=>rate([.25,.5,1,1.5,2][i])}/></div></div></footer>
 </section></main>
 {(help||error)&&<div className="overlay" onClick={()=>{info(false);fail('')}}><article role="dialog" onClick={e=>e.stopPropagation()}><button onClick={()=>{info(false);fail('')}} title="Close"><X/></button>{error||<><h2>Using Rig Studio</h2><p>Choose a character from the library. Use the heart beside a character’s name to save it to your favorites on this device.</p><p>Drag the preview to rotate, scroll to zoom, or choose a preset view. Show rig reveals the animated joints.</p><p>Pick a motion and expression, then drag the timeline to inspect a pose. Press Space to play or pause.</p><p>Export Rig saves a ZIP with the selected character’s offline HTML player, TypeScript artwork and C++ / WebAssembly skeleton. It’s a canvas character, not a 3D mesh.</p></>}</article></div>}
 </div>
}