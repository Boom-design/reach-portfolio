import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { extend, useFrame, useThree } from '@react-three/fiber'
import { BallCollider, CuboidCollider, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier'
import { MeshLineGeometry, MeshLineMaterial } from 'meshline'
import { profile } from '../../data/profile'
import { useCardBackTexture, useCardFrontTexture, useStrapTexture } from './cardTextures'

// Make <meshLineGeometry /> and <meshLineMaterial /> usable as JSX.
extend({ MeshLineGeometry, MeshLineMaterial })

// ID card (paper) size in world units. Ratio matches the canvas texture (1024 x 1440).
const CARD_W = 1.5
const CARD_H = 2.11
const CARD_Y = -0.05 // card sits slightly low inside the holder

// Clear plastic holder around the card.
const HOLDER = {
  halfW: 0.86, // half width of the main body
  bottom: -1.2,
  shoulder: 1.08, // where the sides start angling in toward the tab
  tabHalfW: 0.62,
  tabBase: 1.28,
  top: 1.5,
  depth: 0.03,
  bevel: 0.008,
  slotY: 1.37, // center of the slot the clasp hooks through
  slotHalfW: 0.25,
  slotHalfH: 0.06,
}

// Distance from the holder's origin up to where the strap attaches (top of the metal ring).
const CLIP_OFFSET = 2.19

// Holder outline: rounded body, angled shoulders, a top tab with a slot cut out.
function useHolderGeometry() {
  return useMemo(() => {
    const h = HOLDER
    const r = 0.1
    const s = new THREE.Shape()
    s.moveTo(-h.halfW + r, h.bottom)
    s.lineTo(h.halfW - r, h.bottom)
    s.quadraticCurveTo(h.halfW, h.bottom, h.halfW, h.bottom + r)
    s.lineTo(h.halfW, h.shoulder)
    s.lineTo(h.tabHalfW, h.tabBase)
    s.lineTo(h.tabHalfW, h.top - r)
    s.quadraticCurveTo(h.tabHalfW, h.top, h.tabHalfW - r, h.top)
    s.lineTo(-h.tabHalfW + r, h.top)
    s.quadraticCurveTo(-h.tabHalfW, h.top, -h.tabHalfW, h.top - r)
    s.lineTo(-h.tabHalfW, h.tabBase)
    s.lineTo(-h.halfW, h.shoulder)
    s.lineTo(-h.halfW, h.bottom + r)
    s.quadraticCurveTo(-h.halfW, h.bottom, -h.halfW + r, h.bottom)

    // Slot (a hole in the shape)
    const sr = h.slotHalfH
    const slot = new THREE.Path()
    slot.moveTo(-h.slotHalfW + sr, h.slotY - sr)
    slot.lineTo(h.slotHalfW - sr, h.slotY - sr)
    slot.absarc(h.slotHalfW - sr, h.slotY, sr, -Math.PI / 2, Math.PI / 2, false)
    slot.lineTo(-h.slotHalfW + sr, h.slotY + sr)
    slot.absarc(-h.slotHalfW + sr, h.slotY, sr, Math.PI / 2, (Math.PI * 3) / 2, false)
    s.holes.push(slot)

    const geometry = new THREE.ExtrudeGeometry(s, {
      depth: h.depth,
      bevelEnabled: true,
      bevelThickness: h.bevel,
      bevelSize: h.bevel,
      bevelSegments: 2,
      curveSegments: 16,
    })
    geometry.translate(0, 0, -h.depth / 2) // center the thickness on z = 0
    return geometry
  }, [])
}

function Metal(props) {
  return <meshStandardMaterial color="#dfe2e8" metalness={1} roughness={0.22} {...props} />
}

// Lobster clasp: hook through the holder slot, clasp body, swivel, and a ring for the strap.
function Clasp() {
  const hookY = HOLDER.top - 0.05
  return (
    <group>
      {/* Hook loops around the plastic bar above the slot, so it faces sideways */}
      <mesh position={[0, hookY, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.075, 0.016, 10, 28]} />
        <Metal />
      </mesh>
      {/* Clasp body */}
      <mesh position={[0, 1.7, 0]}>
        <capsuleGeometry args={[0.045, 0.2, 6, 14]} />
        <Metal />
      </mesh>
      {/* Spring lever */}
      <mesh position={[0.05, 1.66, 0]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.02, 0.16, 0.035]} />
        <Metal roughness={0.3} />
      </mesh>
      {/* Swivel post and eye */}
      <mesh position={[0, 1.88, 0]}>
        <cylinderGeometry args={[0.022, 0.03, 0.06, 12]} />
        <Metal />
      </mesh>
      <mesh position={[0, 1.94, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.035, 0.012, 8, 20]} />
        <Metal />
      </mesh>
      {/* Ring the strap goes through (top of this ring = CLIP_OFFSET) */}
      <mesh position={[0, CLIP_OFFSET - 0.12, 0]}>
        <torusGeometry args={[0.11, 0.017, 10, 36]} />
        <Metal roughness={0.18} />
      </mesh>
    </group>
  )
}

export default function Lanyard({ isMobile = false, reducedMotion = false }) {
  // One ref per rigid body in the chain: fixed anchor -> j1 -> j2 -> j3 -> card.
  const band = useRef()
  const fixed = useRef()
  const j1 = useRef()
  const j2 = useRef()
  const j3 = useRef()
  const card = useRef()

  // Reused vectors (avoids allocating every frame).
  const vec = useMemo(() => new THREE.Vector3(), [])
  const ang = useMemo(() => new THREE.Vector3(), [])
  const rot = useMemo(() => new THREE.Vector3(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])

  const { viewport, size } = useThree()
  const [dragged, drag] = useState(false) // false, or the grab offset (Vector3) while dragging
  const [hovered, hover] = useState(false)

  // Length of each rope segment. Shorter on mobile so the card sits higher and leaves room for text.
  const segLen = isMobile ? 0.4 : 0.8
  const curvePoints = isMobile ? 16 : 32
  // Damping slowly removes energy so the card settles. Higher = less swinging.
  const damping = reducedMotion ? 6 : 2

  // Anchor point just above the top edge of the screen. On desktop it sits to the right of the text.
  const anchorX = isMobile ? 0 : viewport.width * 0.22
  const anchorY = viewport.height / 2 + 0.5

  // Starting positions (read once on mount). Normally the chain starts sideways,
  // so gravity makes the card swing in on load. With reduced motion it starts hanging straight down.
  const [start] = useState(() => {
    const ax = anchorX
    const ay = anchorY
    if (reducedMotion) {
      return {
        j1: [ax, ay - segLen, 0],
        j2: [ax, ay - segLen * 2, 0],
        j3: [ax, ay - segLen * 3, 0],
        card: [ax, ay - segLen * 3 - CLIP_OFFSET, 0],
      }
    }
    return {
      j1: [ax + segLen * 0.5, ay, 0],
      j2: [ax + segLen, ay, 0],
      j3: [ax + segLen * 1.5, ay, 0],
      card: [ax + segLen * 2, ay, 0],
    }
  })

  // Smooth curve drawn through the joint positions every frame.
  const [curve] = useState(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ])
    c.curveType = 'chordal'
    return c
  })

  const holderGeometry = useHolderGeometry()
  const frontTexture = useCardFrontTexture(profile)
  const backTexture = useCardBackTexture(profile)
  const strapTexture = useStrapTexture(profile.school)

  // --- Physics joints ---
  // A rope joint keeps two bodies at most `segLen` apart but lets them get closer, like a real strap.
  // Chaining three of them gives the strap its bendy, swinging motion.
  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], segLen])
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], segLen])
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], segLen])
  // A spherical (ball) joint pins the last strap point to the clasp ring above the card.
  // The card can rotate freely around that point, which makes it swing and twist.
  useSphericalJoint(j3, card, [[0, 0, 0], [0, CLIP_OFFSET, 0]])

  // Keep the anchor at the top of the screen when the window is resized.
  useEffect(() => {
    fixed.current?.setTranslation({ x: anchorX, y: anchorY, z: 0 }, true)
  }, [anchorX, anchorY])

  useEffect(() => {
    if (!hovered && !dragged) return
    document.body.style.cursor = dragged ? 'grabbing' : 'grab'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [hovered, dragged])

  useFrame((state, delta) => {
    if (dragged) {
      // Turn the 2D pointer into a 3D point near the z = 0 plane, then move the card there.
      // While dragged the card is kinematic: we set its position and physics pulls the strap along.
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
      dir.copy(vec).sub(state.camera.position).normalize()
      vec.add(dir.multiplyScalar(state.camera.position.length()))
      ;[card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp())
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      })
    }

    if (fixed.current && j1.current && j2.current && j3.current && card.current && band.current) {
      // j1/j2 get a smoothed ("lerped") position so the drawn strap does not jitter.
      // The further the body moved, the faster the smoothed point catches up.
      const minSpeed = 10
      const maxSpeed = 50
      ;[j1, j2].forEach((ref) => {
        if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation())
        const distance = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(ref.current.translation())))
        // Clamp to 1: on a slow frame (big delta) a factor above 1 would overshoot and blow up.
        const alpha = Math.min(1, delta * (minSpeed + distance * (maxSpeed - minSpeed)))
        ref.current.lerped.lerp(ref.current.translation(), alpha)
      })

      curve.points[0].copy(j3.current.translation())
      curve.points[1].copy(j2.current.lerped)
      curve.points[2].copy(j1.current.lerped)
      curve.points[3].copy(fixed.current.translation())
      band.current.geometry.setPoints(curve.getPoints(curvePoints))

      // Gently push the card's spin around the Y axis back toward facing the camera.
      ang.copy(card.current.angvel())
      rot.copy(card.current.rotation())
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z })
    }
  })

  const segmentProps = {
    type: 'dynamic',
    canSleep: true,
    colliders: false,
    angularDamping: damping,
    linearDamping: damping,
  }

  const endDrag = (e) => {
    e.target.releasePointerCapture?.(e.pointerId)
    drag(false)
  }

  const faceZ = 0.004 // card front/back sit just off center, inside the holder

  return (
    <>
      {/* The anchor is "fixed": physics never moves it. */}
      <RigidBody ref={fixed} type="fixed" position={[anchorX, anchorY, 0]} />
      {/* Strap segments: small invisible balls connected by rope joints. */}
      <RigidBody ref={j1} position={start.j1} {...segmentProps}>
        <BallCollider args={[0.1]} />
      </RigidBody>
      <RigidBody ref={j2} position={start.j2} {...segmentProps}>
        <BallCollider args={[0.1]} />
      </RigidBody>
      <RigidBody ref={j3} position={start.j3} {...segmentProps}>
        <BallCollider args={[0.1]} />
      </RigidBody>

      {/* The card. Dynamic normally; kinematic while the user drags it. */}
      <RigidBody
        ref={card}
        position={start.card}
        {...segmentProps}
        type={dragged ? 'kinematicPosition' : 'dynamic'}
      >
        <CuboidCollider
          args={[HOLDER.halfW, (HOLDER.top - HOLDER.bottom) / 2, HOLDER.depth / 2 + HOLDER.bevel]}
          position={[0, (HOLDER.top + HOLDER.bottom) / 2, 0]}
        />
        <group
          onPointerOver={() => hover(true)}
          onPointerOut={() => hover(false)}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerDown={(e) => {
            e.stopPropagation()
            e.target.setPointerCapture?.(e.pointerId)
            // Remember where on the card we grabbed so it does not jump to the pointer.
            drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation())))
          }}
        >
          {/* ID card front */}
          <mesh position={[0, CARD_Y, faceZ]}>
            <planeGeometry args={[CARD_W, CARD_H]} />
            <meshStandardMaterial map={frontTexture} alphaTest={0.5} roughness={0.6} />
          </mesh>
          {/* ID card back */}
          <mesh position={[0, CARD_Y, -faceZ]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[CARD_W, CARD_H]} />
            <meshStandardMaterial map={backTexture} alphaTest={0.5} roughness={0.6} />
          </mesh>

          {/* Clear plastic holder. Plain transparency instead of real refraction keeps it cheap on phones. */}
          <mesh geometry={holderGeometry} renderOrder={1}>
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.1}
              roughness={0.08}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.05}
              depthWrite={false}
            />
          </mesh>

          <Clasp />
        </group>
      </RigidBody>

      {/* The visible strap: a flat band (meshline) following the curve through the joints. */}
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={[size.width, size.height]}
          useMap
          map={strapTexture}
          repeat={[-2, 1]}
          lineWidth={isMobile ? 0.9 : 1}
        />
      </mesh>
    </>
  )
}
