import Journey from './components/Journey'
import { CompareSheet } from './components/Compare'
import { SogdianSheet } from './components/Sogdian'
import { FrameSheet } from './components/Frame'
import { InscriptionSheet } from './components/Inscription'
import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Hints, LampToast, Loading, MovePad, RoomCard, TopBar, ViewMenu } from './components/Chrome'
import MuralViewer from './components/MuralViewer'
import { DailyLifePanel, TimelineOverlay } from './components/Overlays'
import { Lightbox, PhotoGallery } from './components/Photos'
import { loadPhotos } from './data/photos'
import { AmbientSound, Captions, TourController } from './components/Guide'
import { loadAudioIndex } from './audio/guide'
import { StoreProvider, useStore } from './store'

const Museum = lazy(() => import('./three/Museum'))
const PanoViewer = lazy(() => import('./components/Pano'))

function useIsTouch() {
  const [t, setT] = useState(false)
  useEffect(() => { setT(window.matchMedia('(pointer: coarse), (max-width:700px)').matches) }, [])
  return t
}

function Experience() {
  const { entered, viewer, panel, resetStation, lightbox, lang, tour } = useStore()
  useEffect(() => { loadPhotos(); loadAudioIndex() }, [])
  useEffect(() => {
    document.documentElement.lang = lang === 'zhuz' ? 'zh-Hans' : lang === 'zh' ? 'zh-Hans' : lang
    document.documentElement.dataset.lang = lang
  }, [lang])
  const [ready, setReady] = useState(false)
  const touch = useIsTouch()
  useEffect(() => { if (entered) resetStation() }, [entered]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="relative h-full w-full overflow-hidden">
      {ready && (
        <div className="absolute inset-0" aria-label={{uz:'Uch o‘lchamli ko‘rgazma zali',en:'3D exhibition hall',ru:'Выставочный зал 3D',zh:'三维展厅',zhuz:'三维展厅 · 3D zal'}[lang]}>
          <Suspense fallback={null}><Museum /></Suspense>
        </div>
      )}
      <div className="vignette pointer-events-none absolute inset-0" />

      {!entered && <a className="fixed left-4 top-5 z-[60] btn px-3" href="#">← Afrosiyob</a>}
      <AnimatePresence>{!entered && <Loading key="loading" onReady={() => setReady(true)} />}</AnimatePresence>

      {entered && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6, duration: 1 }}>
          <TopBar />
          <RoomCard />

          {tour === null && <div className="pointer-events-none fixed inset-x-3 top-[120px] z-[22] flex justify-end lg:top-[76px] lg:right-5"><ViewMenu /></div>}
          <LampToast />
          {touch && <div className="pointer-events-none fixed right-3 bottom-[210px] z-[18] sm:right-5 sm:bottom-[112px]"><MovePad /></div>}
          <Hints />
          <TourController />
        </motion.div>
      )}
      {entered && <Journey />}
      <Captions />
      <AmbientSound />

      <AnimatePresence>
        {panel === 'timeline' && <TimelineOverlay key="tl" />}
        {panel === 'daily' && <DailyLifePanel key="daily" />}
        {panel === 'photos' && <PhotoGallery key="photos" />}
        {panel === 'compare' && <CompareSheet key="compare" />}
        {panel === 'sogdian' && <SogdianSheet key="sogdian" />}
        {panel === 'frame' && <FrameSheet key="frame" />}
        {panel === 'inscription' && <InscriptionSheet key="inscription" />}
        {panel === 'pano' && <Suspense key="pano" fallback={null}><PanoViewer /></Suspense>}
      </AnimatePresence>
      <AnimatePresence>{viewer && <MuralViewer key="viewer" v={viewer} />}</AnimatePresence>
      <AnimatePresence>{lightbox && <Lightbox key="lightbox" p={lightbox} />}</AnimatePresence>
    </main>
  )
}

const GuidePad = lazy(() => import('./components/GuidePad'))

const Visit=lazy(()=>import('./Visit'))
export default function App() {
  const [hash,setHash]=useState(location.hash)
  useEffect(()=>{
    const navigate=()=>setHash(location.hash)
    window.addEventListener('hashchange',navigate)
    return ()=>window.removeEventListener('hashchange',navigate)
  },[])
  // #gid — the phone audio-guide keypad used with the printed map
  const pad = hash.startsWith('#gid')
  return <StoreProvider key={pad?"pad":hash==="#tour"?"tour":hash==="#360"?"360":"visit"}>{pad ? <Suspense fallback={null}><GuidePad /></Suspense> : hash==="#tour" ? <Experience /> : <Suspense fallback={<div className="p-10">Afrosiyob …</div>}><Visit /></Suspense>}</StoreProvider>
}
