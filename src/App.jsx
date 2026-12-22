
import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languageData from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'

export default function App() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)

  const languages = Array.from(
    { length: 117 },
    () => ({ ...languageData[0] })
  )

  // Background music
  useEffect(() => {
    const music = new Audio('/music/song.mp3')

    music.preload = 'auto'
    music.loop = true
    music.volume = 0.5

    // Start immediately after first user interaction
    const startMusic = () => {
      music.play()
        .then(() => {
          console.log('Background music started! 🎵')
        })
        .catch((error) => {
          console.log('Music playback error:', error)
        })

      document.removeEventListener('pointerdown', startMusic)
      document.removeEventListener('keydown', startMusic)
    }

    document.addEventListener('pointerdown', startMusic)
    document.addEventListener('keydown', startMusic)

    return () => {
      music.pause()
      music.removeAttribute('src')
      music.load()

      document.removeEventListener('pointerdown', startMusic)
      document.removeEventListener('keydown', startMusic)
    }
  }, [])

  // Flower animation
  useEffect(() => {
    let cancelled = false

    loadFonts().then((stacks) => {
      if (cancelled) return

      const atlas = buildAtlas(languages, stacks)

      const small =
        Math.min(window.innerWidth, window.innerHeight) < 700

      const t0 = performance.now()

      const flower = buildFlower(atlas.entries, {
        density: small ? 0.6 : 1
      })

      console.info(
        `[flower] ${flower.count} sentences · ${flower.languages} languages · ${(performance.now() - t0) | 0} ms`
      )

      if (!cancelled) {
        setData({ atlas, flower })
      }
    }).catch((error) => {
      console.error('Flower loading failed:', error)
    })

    const onKey = (e) => {
      if (e.key === 'r' || e.key === 'R') {
        setPlayId((n) => n + 1)
      }
    }

    window.addEventListener('keydown', onKey)

    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{
        antialias: false,
        powerPreference: 'high-performance'
      }}
      camera={{
        fov: 38,
        near: 0.05,
        far: 250,
        position: [3, 2, 4]
      }}
    >
      {data && (
        <Experience
          key={playId}
          atlas={data.atlas}
          flower={data.flower}
          playId={playId}
        />
      )}
    </Canvas>
  )
}
