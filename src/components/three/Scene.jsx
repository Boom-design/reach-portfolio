import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import Lanyard from './Lanyard'

export default function Scene({ isMobile, reducedMotion }) {
  return (
    <Canvas
      // Cap pixel ratio: high-DPI phones would otherwise render 3-4x the pixels.
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, isMobile ? 18 : 13], fov: 25 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      // Stop the browser from scrolling/zooming while the card is dragged on touch screens.
      style={{ touchAction: 'none' }}
    >
      <ambientLight intensity={Math.PI * 0.25} />
      <directionalLight position={[3, 4, 6]} intensity={1.2} />

      <Suspense fallback={null}>
        {/*
          Physics world. Strong gravity makes the light card feel snappy.
          A larger fixed time step on mobile means fewer physics steps per second (cheaper);
          interpolation keeps the motion smooth between steps.
        */}
        <Physics gravity={[0, -40, 0]} timeStep={isMobile ? 1 / 40 : 1 / 60} interpolate>
          {/* key remounts the lanyard when switching layouts, so the joints are rebuilt */}
          <Lanyard key={isMobile ? 'mobile' : 'desktop'} isMobile={isMobile} reducedMotion={reducedMotion} />
        </Physics>
      </Suspense>

      {/* Soft studio-style reflections built from light panels; no HDR file to download. */}
      <Environment resolution={256} background={false}>
        <color attach="background" args={['#05060f']} />
        <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="#ffb3a7" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={8} color="#ff8a7a" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
      </Environment>
    </Canvas>
  )
}
