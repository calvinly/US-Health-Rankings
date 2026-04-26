import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import * as topojson from 'topojson-client'
import { geoPath } from 'd3-geo'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { GeoPermissibleObjects } from 'd3-geo'
import { FIPS_TO_CODE } from '../../lib/stateNames'
import { useAppStore } from '../../store/useAppStore'
import StateMesh from './StateMesh'

interface StateFeature {
  code: string
  shape: THREE.Shape
}

function parseSvgPath(d: string): [number, number][][] {
  const polygons: [number, number][][] = []
  let current: [number, number][] = []
  const re = /([MLZmlz])([^MLZmlz]*)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(d)) !== null) {
    const cmd = m[1].toUpperCase()
    const nums = m[2].trim().split(/[\s,]+/).filter(Boolean).map(Number)
    if (cmd === 'M') {
      if (current.length > 2) polygons.push(current)
      current = []
      for (let i = 0; i + 1 < nums.length; i += 2) current.push([nums[i], nums[i + 1]])
    } else if (cmd === 'L') {
      for (let i = 0; i + 1 < nums.length; i += 2) current.push([nums[i], nums[i + 1]])
    } else if (cmd === 'Z') {
      if (current.length > 2) polygons.push(current)
      current = []
    }
  }
  if (current.length > 2) polygons.push(current)
  return polygons
}

// Lerps camera to the zoom position for the selected state (or back to overview).
// OrbitControls is disabled via its React `enabled` prop while selectedState is set,
// so this component owns the camera exclusively during those frames.
// On landing it calls controls.update() to re-derive OrbitControls' internal
// spherical from the final camera position, preventing a snap when the user first
// drags after zoom.
function CameraController({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const { camera } = useThree()
  const selectedState  = useAppStore((s) => s.selectedState)
  const stateCentroids = useAppStore((s) => s.stateCentroids)

  const destPos        = useRef(new THREE.Vector3(0, 95, 130))
  const destTarget     = useRef(new THREE.Vector3(0, 4, 0))
  const currTarget     = useRef(new THREE.Vector3(0, 4, 0))
  const flying         = useRef(false)
  const flyingToState  = useRef(false)  // true = zoom-in, false = zoom-out

  useEffect(() => {
    if (selectedState && stateCentroids[selectedState]) {
      const [cx, , cz] = stateCentroids[selectedState]
      destPos.current.set(cx, 46, cz + 0.5)
      destTarget.current.set(cx, 0, cz)
      flyingToState.current = true
    } else {
      destPos.current.set(0, 95, 130)
      destTarget.current.set(0, 4, 0)
      flyingToState.current = false
    }
    flying.current = true
  }, [selectedState, stateCentroids])

  useFrame((_, delta) => {
    if (!flying.current) return
    const k = 1 - Math.exp(-3.5 * Math.min(delta, 0.05))

    camera.position.lerp(destPos.current, k)
    currTarget.current.lerp(destTarget.current, k)
    camera.lookAt(currTarget.current)

    if (camera.position.distanceTo(destPos.current) < 0.04) {
      // Only sync OrbitControls on zoom-out so drag works after deselecting.
      // Calling controls.update() during zoom-in snaps the camera because
      // OrbitControls repositions it from its stale stored spherical.
      if (!flyingToState.current && controlsRef.current) {
        controlsRef.current.target.copy(destTarget.current)
        controlsRef.current.update()
      }
      flying.current = false
    }
  })

  return null
}

function StatesGroup() {
  const [features, setFeatures] = useState<StateFeature[]>([])
  const {
    statesData, activeMeasureId,
    hoveredState, selectedState, compareState, isCompareMode, theme,
    setHoveredState, setSelectedState, setCompareState, setStateCentroids,
  } = useAppStore()

  useEffect(() => {
    fetch('/states-albers-10m.json')
      .then((r) => r.json())
      .then((topo: Topology) => {
        const geomCol    = topo.objects['states'] as GeometryCollection
        const featureCol = topojson.feature(topo, geomCol) as GeoJSON.FeatureCollection
        const pathGen    = geoPath()

        type RawState = { code: string; polys: [number, number][][] }
        const rawStates: RawState[] = []
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity

        for (const feat of featureCol.features) {
          const fips = String((feat as GeoJSON.Feature).id ?? '').padStart(2, '0')
          const code = FIPS_TO_CODE[fips]
          if (!code || code === 'DC') continue
          const svgPath = pathGen(feat as GeoPermissibleObjects)
          if (!svgPath) continue
          const polys = parseSvgPath(svgPath)
          if (polys.length === 0) continue
          for (const poly of polys)
            for (const [x, y] of poly) {
              if (x < minX) minX = x; if (x > maxX) maxX = x
              if (y < minY) minY = y; if (y > maxY) maxY = y
            }
          rawStates.push({ code, polys })
        }

        const cx      = (minX + maxX) / 2
        const cy      = (minY + maxY) / 2
        const mapSpan = Math.max(maxX - minX, maxY - minY)
        const scale   = 100 / mapSpan

        const result: StateFeature[]                         = []
        const centroids: Record<string, [number, number, number]> = {}

        for (const { code, polys } of rawStates) {
          const sorted = polys.slice().sort((a, b) => b.length - a.length)
          const main   = sorted[0]

          const pts = main.map(([x, y]) => new THREE.Vector2(
            (x - cx) * scale,
            -(y - cy) * scale,
          ))

          const shape = new THREE.Shape()
          shape.moveTo(pts[0].x, pts[0].y)
          for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i].x, pts[i].y)
          shape.closePath()

          // World centroid: mesh rotation [-PI/2,0,0] maps shape (x,y) → world (x,0,-y)
          // (Used by CameraController for click-to-zoom.)
          const shapeX = pts.reduce((s, p) => s + p.x, 0) / pts.length
          const shapeY = pts.reduce((s, p) => s + p.y, 0) / pts.length
          centroids[code] = [shapeX, 0, -shapeY]

          result.push({ code, shape })
        }

        setFeatures(result)
        setStateCentroids(centroids)
      })
  }, [])

  const hasSelection = !!(selectedState || compareState)

  const handleClick = (code: string) => {
    if (isCompareMode && selectedState && code !== selectedState) {
      setCompareState(code)
    } else {
      setSelectedState(selectedState === code ? null : code)
    }
  }

  return (
    <group>
      {features.map(({ code, shape }) => {
        const mData =
          statesData[code]?.measures?.[activeMeasureId] ??
          statesData[code]?.overall
        return (
          <StateMesh
            key={code}
            stateCode={code}
            shape={shape}
            measureData={mData}
            isHovered={hoveredState === code}
            isSelected={selectedState === code}
            isCompared={compareState === code}
            hasSelection={hasSelection}
            onHover={setHoveredState}
            onClick={handleClick}
            theme={theme}
          />
        )
      })}
    </group>
  )
}

export default function Map3DScene() {
  const theme         = useAppStore((s) => s.theme)
  const selectedState = useAppStore((s) => s.selectedState)
  const isDark        = theme === 'dark'
  const controlsRef   = useRef<any>(null)

  return (
    <Canvas
      shadows
      camera={{ position: [0, 95, 130], fov: 38, near: 0.1, far: 1000 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      {/* Lighting — warm key light, cool subtle fill, no extra coloured point. */}
      <ambientLight intensity={isDark ? 0.55 : 0.8} color={isDark ? '#FFE9C8' : '#FFFFFF'} />
      <directionalLight
        position={[-50, 80, 60]}
        intensity={isDark ? 1.6 : 2.0}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={300}
        shadow-camera-left={-90}
        shadow-camera-right={90}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        color={isDark ? '#FFE0B0' : '#FFF5E0'}
      />
      <directionalLight
        position={[50, 40, -30]}
        intensity={isDark ? 0.25 : 0.35}
        color={isDark ? '#9CB0C8' : '#D8E0EC'}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <shadowMaterial opacity={isDark ? 0.25 : 0.12} />
      </mesh>

      {/* disabled via React prop so drei's own useEffect honours it — manually
          setting controlsRef.current.enabled gets overwritten by drei's sync. */}
      <OrbitControls
        ref={controlsRef}
        enabled={!selectedState}
        enablePan={false}
        minPolarAngle={Math.PI / 6}     // ~30° — allows fairly overhead view
        maxPolarAngle={Math.PI / 2.2}   // ~82° — prevents fully horizontal
        minAzimuthAngle={-Math.PI / 2}
        maxAzimuthAngle={Math.PI / 2}
        minDistance={60}
        maxDistance={260}
        target={[0, 4, 0]}
        enableDamping
        dampingFactor={0.08}
      />

      <CameraController controlsRef={controlsRef} />

      <Suspense fallback={null}>
        <StatesGroup />
      </Suspense>

      <EffectComposer>
        <Bloom
          intensity={isDark ? 0.85 : 0.4}
          luminanceThreshold={0.55}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  )
}
