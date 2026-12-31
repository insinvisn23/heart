import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import photo from './photo.jpg';
import song from './song.mp3';
import {startFx} from './fx.js';
import {opening,paragraphs,duaTitle,dua,english} from './letter.js';
// **bold** and *italic* from the letter text
const rich=s=>s.startsWith('**')?<><strong>{s.split('**')[1]}</strong>{s.split('**')[2]}</>:s;
import './style.css';

const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const readNow=()=>Object.fromEntries(fmt.formatToParts(new Date()).map(p=>[p.type,p.value]));

function useCairoTime(){const[t,set]=useState(readNow);useEffect(()=>{let id;const run=()=>{clearTimeout(id);set(readNow());id=setTimeout(run,1000-Date.now()%1000+15);};run();document.addEventListener('visibilitychange',run);return()=>{clearTimeout(id);document.removeEventListener('visibilitychange',run);};},[]);return t;}

function Fx(){const ref=useRef();useEffect(()=>startFx(ref.current),[]);return <canvas ref={ref} className="fx" aria-hidden="true"/>;}

function Envelope({onDone,onOpen}){const[open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const id=setTimeout(onDone,3400);return()=>clearTimeout(id);},[open]);
 return <div className="scene env-scene" dir="rtl">
  <p className="hint">{open?'\u00a0':'افتحي جوابك...'}</p>
  <button className={'env'+(open?' open':'')} onClick={()=>{if(!open){onOpen();setOpen(true);}}} aria-label="افتحي جوابك">
   <span className="back paper"/><span className="peek"><img src={photo} alt=""/></span><span className="front paper"/><span className="flap"><i className="paper"/></span>
   <span className="post" dir="rtl">إلى بسبوسي ♥</span>
   <span className="seal"><span className="half l"/><span className="half r"/><b>♥</b></span>
  </button></div>;}

function Memory({onNext}){return <div className="scene memory" dir="rtl">
  <figure className="frame"><div><img src={photo} alt="إيدين متشابكين قدام شجرة الكريسماس"/></div><figcaption>أنا وإنتِ يا بسبوسي</figcaption></figure>
  <button className="pill" onClick={onNext}>اقري الجواب</button></div>;}

function Letter({onBack}){return <div className="scene letter-scene" dir="rtl">
  <article className="letter paper">
   <h1>{opening}</h1>
   {paragraphs.map((p,i)=><p key={i}>{rich(p)}</p>)}
   <div className="orn">❦</div>
   <h2>{duaTitle}</h2>
   {dua.map((p,i)=><p key={i} className="dua">{rich(p)}</p>)}
   <div className="orn">❦</div>
   {english.map((p,i)=><p key={i} className="en" dir="ltr">{p.startsWith('**')?rich(p):p.replaceAll('*','')}</p>)}
  </article>
  <button className="pill" onClick={onBack}>ارجعي للصورة</button></div>;}

function App(){
 const t=useCairoTime();const isNew=PREVIEW||+t.year>=2027;
 const[scene,setScene]=useState('home');const[sound,setSound]=useState(false);
 const audio=useRef(null),wasOld=useRef(!isNew);
 useEffect(()=>{if(!isNew)return;const id=setTimeout(()=>setScene('envelope'),wasOld.current?12000:7000);return()=>clearTimeout(id);},[isNew]);
 const play=()=>{const el=audio.current;el.muted=false;el.play().then(()=>setSound(true)).catch(()=>setSound(false));};
 useEffect(()=>{if(isNew&&sound)play();},[isNew]);
 // phones pause audio when the screen locks: resume on the next touch
 useEffect(()=>{const wake=e=>{if(sound&&isNew&&audio.current.paused&&!e.target.closest('.sound'))play();};addEventListener('pointerdown',wake);return()=>removeEventListener('pointerdown',wake);},[sound,isNew]);
 const toggle=()=>{const el=audio.current;if(sound){el.pause();setSound(false);return;}
  if(isNew){play();return;}
  // before midnight: unlock playback with this tap, then wait
  el.muted=true;setSound(true);el.play().then(()=>{el.pause();el.currentTime=0;el.muted=false;}).catch(()=>setSound(false));};
 return <main className={(isNew?'new ':'')+'s-'+scene}>
  <img className="backdrop" src={photo} alt=""/>
  <section className="stage">
   <img className="photo" src={photo} alt="إيدين متشابكين قدام شجرة الكريسماس" fetchPriority="high"/>
   <div className="shade"/>
   <header><time className="clock">{t.hour}<i>:</i>{t.minute}<i>:</i>{t.second}</time><time className="day">{t.month}/{t.day}/{t.year}</time></header>
   <div className="year" aria-live="polite">
    <span className="y old">2026</span>{isNew&&<span className="y next">2027</span>}
   </div>
   {isNew&&<div className="flare"/>}
   {isNew&&scene==='home'&&<button className="pill reopen" dir="rtl" onClick={()=>setScene('envelope')}>جوابك مستنيكي ✉</button>}
  </section>
  {scene==='envelope'&&<Envelope onOpen={()=>{if(!sound)play();}} onDone={()=>setScene('memory')}/>}
  {scene==='memory'&&<Memory onNext={()=>setScene('letter')}/>}
  {scene==='letter'&&<Letter onBack={()=>setScene('home')}/>}
  {isNew&&<Fx/>}
  <audio ref={audio} src={song} loop preload="auto"/>
  <button className="sound" dir="rtl" onClick={toggle} aria-pressed={sound}>{sound?(isNew?'❚❚ وقّفي الأغنية':'♪ الأغنية هتبدأ الساعة ١٢'):'♪ شغّلي الأغنية'}</button>
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
