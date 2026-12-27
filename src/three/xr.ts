import * as T from 'three'
import {loadPhotos,wallPhoto,photoCanvas} from '../data/photos'
export async function startXR(kind: 'AR' | 'VR') {
  if (!navigator.xr) throw Error()
  const ar = kind === 'AR'
  const session = await navigator.xr.requestSession(ar ? 'immersive-ar' : 'immersive-vr')
  const r = new T.WebGLRenderer({ alpha: ar }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera()
  const walls: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = []
  session.addEventListener(
    'end',
    () => {
      r.setAnimationLoop(null)
      for (const w of walls) {
        w.material.map?.dispose()
        w.material.dispose()
        w.geometry.dispose()
      }
      r.dispose()
    },
    { once: true },
  )
  try {
    r.xr.enabled = true
    r.xr.setReferenceSpaceType('local')
    await r.xr.setSession(session)
    if (!ar) scene.background = new T.Color('#241811')
    for (const [i, k] of (['west', 'south', 'east', 'north'] as const).entries()) {
      const photo=wallPhoto(await loadPhotos(),k)
      if(!photo)throw Error()
      const map = new T.CanvasTexture(await photoCanvas(photo))
      map.colorSpace = T.SRGBColorSpace
      const size = ar ? 1.4 : 8,
        wall = new T.Mesh(
          new T.PlaneGeometry(size, (size * map.image.height) / map.image.width),
          new T.MeshBasicMaterial({ map }),
        )
      wall.rotation.y = (i * Math.PI) / 2
      wall.position.set(0, 0, -size / 2 - (ar ? 0.7 : 0)).applyEuler(wall.rotation)
      walls.push(wall)
      scene.add(wall)
      if (ar) break
    }
    r.setAnimationLoop(() => r.render(scene, cam))
  } catch (e) {
    await session.end()
    throw e
  }
}
