import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rankToHeight, getGlowIntensity } from '../../lib/heightScale'
import type { MeasureData } from '../../types'

interface Props {
  stateCode: string
  shape: THREE.Shape
  measureData: MeasureData | undefined
  isHovered: boolean
  isSelected: boolean
  isCompared: boolean
  hasSelection: boolean
  onHover: (code: string | null) => void
  onClick: (code: string) => void
  theme: 'dark' | 'light'
}

// Soft warm-gold glow (matches --accent in the legend) on a cool blue-gray base.
const AMBER_EMISSIVE   = new THREE.Color('#E8B24A')
const COMPARE_EMISSIVE = new THREE.Color('#3D8FE0')
const BASE_DARK        = new THREE.Color('#373F52')   // legend tier-5 cool blue-gray
const BASE_LIGHT       = new THREE.Color('#DCE0E8')   // matching light-mode tile
const HOVER_DARK       = new THREE.Color('#4C556A')   // legend tier-4
const HOVER_LIGHT      = new THREE.Color('#C8CDD8')
const COMPARE_DARK     = new THREE.Color('#1F3142')
const COMPARE_LIGHT    = new THREE.Color('#C8D6E4')

export default function StateMesh({
  stateCode, shape,
  measureData,
  isHovered, isSelected, isCompared, hasSelection,
  onHover, onClick, theme,
}: Props) {
  const meshRef     = useRef<THREE.Mesh>(null!)
  const matRef      = useRef<THREE.MeshStandardMaterial>(null!)
  const emissiveRef = useRef(new THREE.Color('#E8B24A'))

  const rank          = measureData?.rank ?? null
  const targetHeight  = rankToHeight(rank)
  const glowIntensity = getGlowIntensity(rank)
  const isDark        = theme === 'dark'

  const geometry = useMemo(() => new THREE.ExtrudeGeometry(shape, {
    depth: 1,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 1,
  }), [shape])

  const heightRef  = useRef(0.01)
  const opacityRef = useRef(1)
  const liftRef    = useRef(0)

  useFrame((_, delta) => {
    if (!meshRef.current || !matRef.current) return
    const dt = Math.min(delta, 0.05)
    const k  = 1 - Math.exp(-6 * dt)

    heightRef.current += (targetHeight - heightRef.current) * k
    meshRef.current.scale.z = Math.max(0.01, heightRef.current)

    const liftTarget = isHovered ? targetHeight * 0.15 : 0
    liftRef.current  += (liftTarget - liftRef.current) * k
    meshRef.current.position.y = liftRef.current

    const targetOpacity    = hasSelection && !isSelected && !isCompared ? 0 : 1.0
    opacityRef.current    += (targetOpacity - opacityRef.current) * k
    matRef.current.opacity    = opacityRef.current
    meshRef.current.visible   = opacityRef.current > 0.01

    let colorTarget: THREE.Color
    if (isHovered) {
      colorTarget = isDark ? HOVER_DARK : HOVER_LIGHT
    } else if (isCompared) {
      colorTarget = isDark ? COMPARE_DARK : COMPARE_LIGHT
    } else {
      colorTarget = isDark ? BASE_DARK : BASE_LIGHT
    }
    matRef.current.color.lerp(colorTarget, k)

    const targetEmissive = isCompared ? COMPARE_EMISSIVE : AMBER_EMISSIVE
    emissiveRef.current.lerp(targetEmissive, k)
    matRef.current.emissive.copy(emissiveRef.current)

    const compareGlow = isCompared ? 0.7 : 0
    const rankGlow    = glowIntensity * (isHovered ? 1.4 : 1.0)
    const targetGlow  = isCompared ? compareGlow : rankGlow
    matRef.current.emissiveIntensity += (targetGlow - matRef.current.emissiveIntensity) * k
  })

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[1, 1, 0.01]}
      castShadow
      receiveShadow
      onPointerEnter={(e) => { e.stopPropagation(); onHover(stateCode) }}
      onPointerLeave={(e) => { e.stopPropagation(); onHover(null) }}
      onClick={(e) => { e.stopPropagation(); onClick(stateCode) }}
    >
      <meshStandardMaterial
        ref={matRef}
        color={isDark ? BASE_DARK : BASE_LIGHT}
        emissive={AMBER_EMISSIVE}
        emissiveIntensity={glowIntensity}
        roughness={0.78}
        metalness={0.12}
        transparent
        opacity={1}
      />
    </mesh>
  )
}
