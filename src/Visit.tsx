import Walk from './Walk'
import {useEffect,useState,useRef} from 'react'
import {LanguageMenu} from './components/Chrome'
import {useStore} from './store'
import {usePhotos,type Photo} from './data/photos'
import images from './collection.json'
import Relief from './Relief'
import './visit.css'

type Entry=Pick<Photo,'src'|'page'|'author'|'license'|'licenseUrl'> & {thumb?:string}
const archive:Record<number,Entry>=images
function Credit({p}:{p:Entry}){
 return <small><a target="_blank" rel="noreferrer" href={p.page}>© {p.author} ↗</a> · <a target="_blank" rel="noreferrer" href={p.licenseUrl?.replace('http:','https:')}>{p.license}</a> · Web JPEG</small>
}
export default function Visit(){
 const {lang}=useStore()
 const tr=(uz:string,en:string,ru:string,zh:string)=>lang==='uz'?uz:lang==='en'?en:lang==='ru'?ru:lang==='zhuz'?zh+' · '+uz:zh
 const photos=usePhotos()
 const [view,set]=useState(0)
 const [filter,select]=useState(0)
 const [index,open]=useState(0)
 const [zoom,enlarge]=useState(false)
 const dlg=useRef<HTMLDialogElement>(null)
 useEffect(()=>{document.documentElement.lang=lang==='zhuz'?'zh':lang;document.documentElement.dataset.lang=lang},[lang])
 const mural=tr('Devoriy rasmlar','Murals','Росписи','壁画')
 const facade=tr('Bosh kirish','Entrance','Главный вход','正门')
 const scenes:Entry[]=[archive[0]]
 for(const suffix of ['eced97','58d1ae','cec943','98aa4d']){
   const photo=photos.find(p=>p.id.endsWith('-'+suffix))
   if(photo)scenes.push(photo)
 }
 const labels=[facade,...scenes.slice(1).map((_,i)=>mural+' · 0'+(i+1))]
 const categories=[tr('Barchasi','All','Все','全部'),tr('Topilmalar','Finds','Находки','出土文物'),tr('Sopol','Ceramics','Керамика','陶器'),tr('Muzey','Museum','Музей','博物馆')]
 const entries:{p:Entry,name:string,group:number}[]=[]
 const add=(n:number,name:string,group=2)=>entries.push({p:archive[n],name,group})
 add(1,tr('Terrakota haykalchalari · VII–VIII asrlar','Terracotta figures · 7th–8th c.','Терракотовые фигурки · VII–VIII вв.','陶俑 · 7至8世纪'),1)
 add(4,tr('Geometrik naqshli lagan','Geometric plate','Блюдо с геометрическим узором','几何纹盘'))
 add(2,tr('Qadimiy Afrosiyob maketi','Relief model of ancient Afrasiab','Макет древнего Афрасиаба','古城沙盘'),3)
 add(17,tr('Yozuvli sopol va suyak buyumlar','Inscribed ceramic and bone objects','Керамика и кость с надписями','刻字陶器与骨器'),1)
 add(19,tr('Sopol idishlar · VII–VIII asrlar','Vessels · 7th–8th c.','Сосуды · VII–VIII вв.','陶器 · 7至8世纪'))
 add(18,tr('Sopol buyum · miloddan avvalgi V asr','Ceramic object · 5th c. BCE','Керамика · V в. до н. э.','陶器 · 公元前5世纪'))
 const names=[tr('Vitrinadagi topilmalar','Display case','Витрина с находками','文物展柜'),tr('Katta sopol idish','Large clay vessel','Крупный сосуд','大型陶器'),tr('O‘yma naqsh','Carved ornament','Резной орнамент','雕刻纹饰')]
 ;['ph-khusen-rust','39ba46','3d5e46'].forEach((id,i)=>{
   const p=photos.find(f=>f.id.endsWith(id))
   if(p)entries.push({p,name:names[i],group:1})
 })
 for(const [i,n] of [8,13,7,5,9,10,11,12,6,14,3].entries())add(n,tr('Islom davri lagani','Islamic period plate','Блюдо исламского периода','伊斯兰时期陶盘')+' · '+(i+1))
 add(15,tr('Bo‘rtma naqshli sopol','Relief decoration','Рельефная керамика','浮雕陶器'))
 add(16,tr('Sopol idish bo‘lagi','Vessel fragment','Фрагмент сосуда','陶器残片'))
 ;[0,20,21,22].forEach((n,i)=>add(n,[facade,tr('Fasaddagi relyef','Façade relief','Рельеф фасада','正面浮雕'),tr('Kirish peshtoqi','Entrance façade','Фасад входа','入口立面'),tr('Markaziy bezak','Central motif','Центральный орнамент','中央装饰')][i],3))
 const list=entries.filter(e=>!filter||e.group===filter)
 const item=list[index]??list[0]
 const step=(d:number)=>{enlarge(false);open((index+d+list.length)%list.length)}
 const hint=tr('Surib ko‘ring','Drag to explore','Проведите по экрану','拖动查看')
 if(location.hash==='#360')return <main className="visit scroll-thin"><Walk t={tr}/></main>
 return <main className="visit scroll-thin">
 <header><b>✧　{tr('Samarqand','Samarkand','Самарканд','撒马尔罕')}</b><LanguageMenu/></header>
 <section className="museum">
 <article>
 <em>01　/　3D</em>
 <h1>{tr('Afrosiyob muzeyi','Afrasiab Museum','Музей Афрасиаба','阿夫拉西阿卜博物馆')}</h1>
 <p>{tr('Kirish qismi va devoriy rasmlar zali. Chuqurlik fotosuratlardan baholangan.','Entrance and mural gallery. Depth estimated from photographs.','Вход и зал росписей. Глубина оценена по фотографиям.','正门与壁画厅。纵深根据照片估算。')}</p>
 <a className="primary" href="#360">{tr('Muzey bo‘ylab 360° sayohat','360° museum tour','Тур по музею 360°','博物馆全景游览 360°')} →</a>
 <a className="secondary" href="#collection">{tr('Eksponatlar','Collection','Экспонаты','展品')}　↓</a>
 <a className="secondary" href="#tour">{tr('Avvalgi virtual talqin','Earlier virtual interpretation','Прежняя виртуальная интерпретация','原虚拟复原体验')} ↗</a>
 </article>
 <div>
 <Relief key={view} src={scenes[view].src} view={view} hint={hint}/>
 <aside><strong>{labels[view]}</strong><span>↔ {hint}</span></aside>
 <nav>{scenes.map((p,i)=><button key={i} aria-pressed={view===i} aria-label={labels[i]} onClick={()=>set(i)}><img alt="" src={p.thumb||p.src}/></button>)}</nav>
 <Credit p={scenes[view]}/>
 </div></section>
 <section id="collection"><em>02　/　{entries.length}</em>
 <h2>{tr('Muzey to‘plami','Museum collection','Коллекция музея','馆藏')}</h2>
 <div className="filters">{categories.map((n,i)=><button key={i} aria-pressed={filter===i} onClick={()=>{select(i);open(0)}}>{n}</button>)}</div>
 <div className="cards">{list.map(({p,name},i)=><button key={p.page} onClick={()=>{open(i);enlarge(false);dlg.current?.showModal()}}>
 <img src={p.thumb||p.src} loading="lazy" alt=""/><span>{name}</span></button>)}</div>
 </section>
 <dialog ref={dlg} onKeyDown={e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}}>
 <aside><strong>{item.name}</strong><button aria-label={tr('Yopish','Close','Закрыть','关闭')} onClick={()=>dlg.current?.close()}>×</button></aside>
 <div className="detail" key={index}><img src={item.p.src} data-zoom={zoom} alt={item.name} onClick={()=>enlarge(!zoom)}/></div>
 <aside><button onClick={()=>step(-1)}>‹</button><div>{index+1} / {list.length}　<button onClick={()=>enlarge(!zoom)}>{zoom?'−':'+'}</button><Credit p={item.p}/></div><button onClick={()=>step(1)}>›</button></aside>
 </dialog>
 </main>
}
