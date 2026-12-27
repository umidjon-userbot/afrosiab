import { useMemo, useEffect } from 'react'
import * as T from 'three'
import { useStore } from '../store'
function textile() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')!
  for (const [i, color] of ['#752820', '#e3b15e', '#263d47', '#cd8b46', '#732721'].entries()) {
    const n = [0, 8, 14, 44, 50][i]
    g.fillStyle = color
    g.fillRect(n, n, 1024 - 2 * n, 512 - 2 * n)
  }
  for (let i = 0; i < 32; i++)
    for (const y of [29, 483]) {
      g.fillStyle = '#dcad71'
      g.fillRect(16 + 31 * i, y - 5, 10, 10)
    }
  for (const x of [195, 512, 829]) {
    g.save()
    g.translate(x, 256)
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4)
      g.fillStyle = '#213747'
      g.strokeStyle = '#e8ac59'
      g.lineWidth = 4
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(-42, 85)
      g.lineTo(0, 143)
      g.lineTo(42, 85)
      g.closePath()
      g.fill()
      g.stroke()
    }
    g.fillStyle = '#e5b875'
    g.fillRect(-25, -25, 50, 50)
    g.restore()
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
export function Period() {
  const { era, lite } = useStore()
  const rug = useMemo(() => (era === 'court' ? textile() : null), [era])
  useEffect(() => () => rug?.dispose(), [rug])
  if (era === 'now') return null
  if (era === 'dig')
    return (
      <group>
        <mesh position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshBasicMaterial color="#d4e3e6" />
        </mesh>
        <directionalLight castShadow={!lite} position={[4, 5, -3]} intensity={1.7} shadow-normalBias={0.015} />
        <hemisphereLight args={['#ffefd1', '#ad855e', 1.15]} />
        {[-4, -2, 0, 2, 4].map((x) => (
          <group key={x}>
            {[0, Math.PI / 2].map((a) => (
              <group key={a} rotation={[0, a, 0]}>
                <mesh position={[x, 0.115, 0]}>
                  <boxGeometry args={[0.012, 0.012, 8]} />
                  <meshBasicMaterial color="#e4cd96" />
                </mesh>
                {[-4, 4].map((z) => (
                  <mesh castShadow={!lite} key={z} position={[x, 0.15, z]}>
                    <cylinderGeometry args={[0.035, 0.035, 0.3, 6]} />
                    <meshStandardMaterial color="#825938" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ))}
        {Array.from({ length: 36 }, (_, i) => (
          <mesh
            castShadow={!lite}
            key={i}
            position={[-4.6 + Math.sin(i * 42) * 0.45, 0, Math.cos(i * 1.8) * 3.8]}
            scale={[0.32, 0.16 + (i % 6) * 0.054, 0.55]}
            rotation={[i, i, 0]}
          >
            <dodecahedronGeometry args={[0.8]} />
            <meshStandardMaterial color={i % 2 ? '#ac825b' : '#785338'} flatShading />
          </mesh>
        ))}
      </group>
    )
  return (
    <group>
      <hemisphereLight args={['#ffdfae', '#733a18', 0.56]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[8.6, 4.3]} />
        <meshStandardMaterial map={rug} />
      </mesh>
      {[-4.7, 4.7].flatMap((x) =>
        [-4.7, 4.7].map((z) => (
          <group key={x + ',' + z} position={[x, 0, z]}>
            <mesh position={[0, 3, 0]}>
              <cylinderGeometry args={[0.16, 0.24, 6, 16]} />
              <meshStandardMaterial color="#842e1c" />
            </mesh>
            {[0.3, 0.55, 4.97, 5.23, 5.58].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <cylinderGeometry args={[0.34, 0.32, 0.15, 12]} />
                <meshStandardMaterial color="#eeb957" metalness={0.35} />
              </mesh>
            ))}
          </group>
        )),
      )}
    </group>
  )
}
