import { CompareSheet } from './components/Compare'
import { SogdianSheet } from './components/Sogdian'
import { FrameSheet } from './components/Frame'
import { InscriptionSheet } from './components/Inscription'
import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Hints, LampToast, Loading, ModeSwitch, MovePad, RoomCard, TopBar, ViewMenu } from './components/Chrome'
import MuralViewer from './components/MuralViewer'
import { DailyLifePanel, RestorationStudio, TimelineOverlay } from './components/Overlays'
import { Lightbox, PhotoGallery } from './components/Photos'
import { loadPhotos } from './data/photos'
import { AmbientSound, Captions, TourController } from './components/Guide'
import { loadAudioIndex } from './audio/guide'
import { StoreProvider, useStore } from './store'

const Museum = lazy(() => import('./three/Museum'))
const PanoViewer = lazy(() => import('./components/Pano'))

function useIsTouch() {
  const [t, setT] = useState(false)
  useEffect(() => { setT(window.matchMedia('(pointer: coarse)').matches) }, [])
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
        <div className="absolute inset-0" aria-label="3D exhibition hall. Use the room buttons and the wall viewer for an accessible route through the content.">
          <Suspense fallback={null}><Museum /></Suspense>
        </div>
      )}
      <div className="vignette pointer-events-none absolute inset-0" />

      <AnimatePresence>{!entered && <Loading key="loading" onReady={() => setReady(true)} />}</AnimatePresence>

      {entered && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6, duration: 1 }}>
          <TopBar />
          <RoomCard />
          {tour === null && <div className="pointer-events-none fixed bottom-5 right-5 z-20 hidden sm:block"><ModeSwitch /></div>}
          {tour === null && <div className="pointer-events-none fixed inset-x-3 top-[120px] z-20 flex justify-end sm:hidden"><ViewMenu /></div>}
          <LampToast />
          {touch && <div className="pointer-events-none fixed right-3 top-[42%] z-20 sm:right-5 sm:top-auto sm:bottom-[150px]"><MovePad /></div>}
          <Hints />
          <TourController />
        </motion.div>
      )}
      <Captions />
      <AmbientSound />

      <AnimatePresence>
        {panel === 'timeline' && <TimelineOverlay key="tl" />}
        {panel === 'daily' && <DailyLifePanel key="daily" />}
        {panel === 'restoration' && <RestorationStudio key="rest" />}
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

export default function App() {
  // #gid — the phone audio-guide keypad used with the printed map
  const pad = location.hash.startsWith('#gid')
  return <StoreProvider>{pad ? <Suspense fallback={null}><GuidePad /></Suspense> : <Experience />}</StoreProvider>
}
