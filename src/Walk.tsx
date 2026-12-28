import {useState,useEffect,useRef} from 'react'
import points from './points.json'
import './walk.css'

// Named viewpoints and directed hotspots from the museum's public tour.xml.
// The images stay on the publisher's server. No inferred paths or room dimensions.
const root='https://www.sammuseum.uz/images/pano/museum3/'
const order=[1,2,3,17,16,15,14,13,7,6,5,4,8,9,10,11,12,18]
const faces=['f','r','b','l','u','d']
const turns=['rotateY(0deg)','rotateY(-90deg)','rotateY(180deg)','rotateY(90deg)','rotateX(-90deg)','rotateX(90deg)']
const views:Record<number,typeof points[1]>=points
type Translate=(uz:string,en:string,ru:string,zh:string)=>string
const clamp=(n:number,m:number,M:number)=>Math.min(M,Math.max(m,n))

function Cube({id,go,label,t}:{id:number,go:(id:number)=>void,label:(id:number)=>string,t:Translate}){
 const v=views[id]
 const box=useRef<HTMLDivElement>(null)
 const [loaded,count]=useState(0)
 const [failed,fail]=useState(false)
 const [wide,expand]=useState(false)
 const [retry,again]=useState(0)
 const change=useRef<(dx?:number,dy?:number,dz?:number)=>void>(()=>{})
 useEffect(()=>{
   const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false)}
   window.addEventListener('keydown',escape)
   const stage=box.current!, world=stage.querySelector<HTMLElement>('.world')!
   const pins=Array.from(stage.querySelectorAll<HTMLElement>('.pin'))
   let yaw=v.yaw,pitch=v.pitch,zoom=1,f=500
   const rad=Math.PI/180
   function paint(){
     const w=stage.clientWidth,h=stage.clientHeight
     f=Math.max(w*.417,h*.53)*zoom
     stage.style.perspective=f+'px'
     world.style.transform='translateZ('+f+'px) rotateX('+(-pitch)+'deg) rotateY('+yaw+'deg)'+(id===1?' rotateZ(2deg)':id===2?' rotateX(2deg)':'')
     pins.forEach((pin,i)=>{
       const [,a,b]=v.links[i],x=(a-yaw)*rad,y=b*rad,p=pitch*rad
       const z=Math.cos(x)*Math.cos(y),d=z*Math.cos(p)+Math.sin(y)*Math.sin(p)
       const u=w/2+f*Math.sin(x)*Math.cos(y)/d
       const r=h/2+f*(Math.sin(y)*Math.cos(p)-z*Math.sin(p))/d
       pin.hidden=d<=0||u<20||u>w-20||r<20||r>h-20
       pin.style.left=u+'px';pin.style.top=r+'px'
     })
   }
   change.current=(dx=0,dy=0,dz=0)=>{
     if(dz===-99){yaw=v.yaw;pitch=v.pitch;zoom=1}
     else {yaw+=dx;pitch=clamp(pitch+dy,-90,90);zoom=clamp(zoom+dz,.8,3)}
     paint()
   }
   const fingers=new Map<number,number[]>()
   const distance=()=>{const [a,b]=Array.from(fingers.values());return Math.hypot(a[0]-b[0],a[1]-b[1])}
   function down(e:PointerEvent){
     if((e.target as Element).closest('button'))return
     stage.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])
   }
   function drag(e:PointerEvent){
     const prev=fingers.get(e.pointerId);if(!prev)return
     const before=fingers.size===2?distance():0
     fingers.set(e.pointerId,[e.clientX,e.clientY])
     if(before)change.current(0,0,zoom*(distance()/before-1))
     else change.current((prev[0]-e.clientX)/f/rad,(prev[1]-e.clientY)/f/rad)
   }
   const up=(e:PointerEvent)=>{fingers.delete(e.pointerId)}
   const wheel=(e:WheelEvent)=>{e.preventDefault();change.current(0,0,-e.deltaY*.002)}
   stage.onpointerdown=down;stage.onpointermove=drag;stage.onlostpointercapture=up
   stage.addEventListener('wheel',wheel,{passive:false})
   const observer=new ResizeObserver(paint);observer.observe(stage);paint()
   return ()=>{window.removeEventListener('keydown',escape);observer.disconnect();stage.removeEventListener('wheel',wheel);stage.onpointerdown=stage.onpointermove=stage.onlostpointercapture=null}
 },[v,id])
 return <div className={wide?"sphere wide":"sphere"}>
 <div className="stage" ref={box} tabIndex={0} aria-label={label(id)} onKeyDown={e=>{
   if(e.key.startsWith('Arrow')){e.preventDefault();change.current(e.key==='ArrowLeft'?-12:e.key==='ArrowRight'?12:0,e.key==='ArrowUp'?-10:e.key==='ArrowDown'?10:0)}
 }}>
 <div className="world" key={retry}>
 {faces.map((s,j)=><div key={s} className="face" style={{transform:turns[j]+' translateZ(-511.8px)'}}>
 {[1,2].flatMap(y=>[1,2].map(x=><img key={y+'-'+x} alt="" draggable={false} onError={()=>fail(true)} onLoad={()=>count(n=>n+1)} src={root+'panos/0'+id+'.tiles/'+s+'/l1/'+y+'/l1_'+s+'_'+y+'_'+x+'.jpg'+(retry?'?retry='+retry:'')}/>))}
 </div>)}
 </div>
 {v.links.map(([n])=><button key={n} className="pin" title={label(n)} aria-label={label(n)} onClick={()=>go(n)}>⌃</button>)}
 </div>
 {failed?<button className="pending" onClick={()=>{count(0);fail(false);again(n=>n+1)}}>{t('Qayta yuklash','Retry','Повторить','重试')} ↻</button>:loaded<24&&<div className="pending">360°　{loaded}/24</div>}
 <button className="wideButton" aria-pressed={wide} aria-label={t('Keng ko‘rinish','Expand view','Развернуть','展开')} onClick={()=>expand(!wide)}>{wide?'×':'⛶'}</button>
 <div className="controls">{['‹','−','↺','+','›'].map((s,i)=><button key={s} onClick={()=>change.current([-25,0,0,0,25][i],0,[0,-.25,-99,.25,0][i])}>{s}</button>)}</div>
 </div>
}

export default function Walk({t}:{t:Translate}){
 const [id,set]=useState(1)
 const [seen,visit]=useState([1])
 const go=(n:number)=>{set(n);visit(a=>a.includes(n)?a:[...a,n])}
 const names=[t('Muzey oldi','Exterior','Перед музеем','馆外'),t('Kirish','Entrance','Вход','入口'),t('Foye','Lobby','Фойе','门厅')]
 const label=(n:number)=>{
   if(n<4)return names[n-1]
   if(n===18)return t('2-qavat','Second floor','Второй этаж','二楼')
   if(n>=8&&n<=12)return t('Elchilar zali','Ambassadors’ Hall','Зал послов','使节厅')+' · '+(n-7)
   const hall=n===17?1:n>=15?2:n>=13?3:n>=6?4:5
   return t(hall+'-zal','Hall '+hall,'Зал '+hall,'第'+hall+'厅')+(n===17?'':[16,14,7,5].includes(n)?' · A':' · B')
 }
 return <section className="walk">
 <div className="walkHead"><a href="#">← {t('Bosh sahifa','Home','Главная','首页')}</a><b>360°　·　{seen.length}/18</b>
 <select aria-label={t('Manzil','Viewpoint','Выбор точки','地点')} value={id} onChange={e=>go(+e.target.value)}>
 {order.map(n=><option key={n} value={n}>{label(n)} {seen.includes(n)?'✓':''}</option>)}
 </select></div>
 <Cube key={id} id={id} go={go} label={label} t={t}/>
 <div className="passages">{views[id].links.map(([n])=><button key={n} onClick={()=>go(n)}>↗ {label(n)}</button>)}</div>
 <footer><span>{t('Surib atrofga qarang. O‘tish uchun belgini bosing.','Drag to look around. Tap an arrow to move.','Осмотритесь, перетаскивая панораму. Нажмите стрелку для перехода.','拖动环视，点击箭头移动。')}</span>
 <a href="https://www.sammuseum.uz/3dtours/item/159-muzej-afrasiab" target="_blank" rel="noreferrer">© SamMuseum ↗</a>
 <a href={root+'tour.html?startscene=scene_0'+id} target="_blank" rel="noreferrer">{t('Asl tur','Source tour','Оригинал','原始导览')} ↗</a></footer>
 </section>
}
