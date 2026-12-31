import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { createStallTextures } from './textures';
import { ShopArchitecture } from './ShopArchitecture';
import { ChaiCounter } from './ChaiCounter';
import { ShopInterior } from './ShopInterior';
import { KitchenHelper, RajuCharacter } from './RajuCharacter';
import {
  CAMERA_PRESETS,
  SHOP_HOTSPOTS,
  type CameraPresetId,
  type LightingMood,
  type RajuAction,
} from '../data/stallData';

interface TeaStallSceneProps {
  activePreset: CameraPresetId;
  lightingMood: LightingMood;
  rajuAction: RajuAction;
  exploreMode: boolean;
  showHotspots: boolean;
  reducedMotion: boolean;
  onSelectPreset: (id: CameraPresetId) => void;
  onRajuGreet: () => void;
  onSceneReady: () => void;
}

const MOOD_CONFIG: Record<
  LightingMood,
  {
    bg: string;
    fog: string;
    fogNear: number;
    fogFar: number;
    hemiSky: string;
    hemiGround: string;
    hemiInt: number;
    sunColor: string;
    sunInt: number;
    sunPos: [number, number, number];
    fillInt: number;
    envInt: number;
    interiorTubeInt: number;
  }
> = {
  morning: {
    bg: '#cdd9e0',
    fog: '#d9d5cc',
    fogNear: 11,
    fogFar: 32,
    hemiSky: '#e8f1f8',
    hemiGround: '#8c7a64',
    hemiInt: 1.05,
    sunColor: '#fff1d8',
    sunInt: 2.45,
    sunPos: [5.5, 8.2, 7.5],
    fillInt: 0.65,
    envInt: 0.62,
    interiorTubeInt: 1.45,
  },
  golden: {
    bg: '#d9a87c',
    fog: '#c9936a',
    fogNear: 9,
    fogFar: 28,
    hemiSky: '#ffd9b0',
    hemiGround: '#6a4c36',
    hemiInt: 0.78,
    sunColor: '#ffae60',
    sunInt: 2.8,
    sunPos: [-7.5, 3.6, 6.2],
    fillInt: 0.5,
    envInt: 0.52,
    interiorTubeInt: 2.2,
  },
  evening: {
    bg: '#101420',
    fog: '#141824',
    fogNear: 6,
    fogFar: 22,
    hemiSky: '#28385a',
    hemiGround: '#1a110b',
    hemiInt: 0.26,
    sunColor: '#6f8ec9',
    sunInt: 0.36,
    sunPos: [3, 6, 6],
    fillInt: 0.12,
    envInt: 0.18,
    interiorTubeInt: 2.25,
  },
};

// Subtle ambient floating golden morning dust motes drifting across the entrance
const AmbientDustMotes: React.FC<{ mood: LightingMood; reducedMotion: boolean }> = ({
  mood,
  reducedMotion,
}) => {
  const ref = useRef<THREE.Points>(null);
  const { positions, basePositions } = useMemo(() => {
    const count = 48;
    const arr = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = ((i * 73) % 100) / 100 * 5.6 - 2.8;
      const y = 0.45 + (((i * 41) % 100) / 100) * 2.1;
      const z = -1.2 + (((i * 59) % 100) / 100) * 3.8;
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }
    return { positions: arr, basePositions: base };
  }, []);

  useFrame(({ clock }) => {
    if (reducedMotion || !ref.current) return;
    const t = clock.getElapsedTime();
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < attr.count; i++) {
      attr.setY(i, basePositions[i * 3 + 1] + Math.sin(t * 0.42 + i) * 0.08);
      attr.setX(i, basePositions[i * 3] + Math.cos(t * 0.28 + i * 0.7) * 0.05);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.032}
        color={mood === 'evening' ? '#ffd99c' : '#fff4dc'}
        transparent
        opacity={mood === 'evening' ? 0.48 : 0.34}
        depthWrite={false}
      />
    </points>
  );
};

// Gentle sky clouds (morning/golden) and twinkling evening stars
const SkyAtmosphere: React.FC<{ mood: LightingMood; reducedMotion: boolean }> = ({
  mood,
  reducedMotion,
}) => {
  const cloudsRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Points>(null);

  const starPositions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (((i * 97) % 100) / 100 - 0.5) * 32;
      arr[i * 3 + 1] = 4.6 + (((i * 43) % 100) / 100) * 10;
      arr[i * 3 + 2] = -9 - (((i * 29) % 100) / 100) * 10;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(t * 0.08) * 1.4;
    }
    if (starsRef.current && mood === 'evening') {
      const mat = starsRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.62 + Math.sin(t * 1.4) * 0.16;
    }
  });

  if (mood === 'evening') {
    return (
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.07} color="#eef2ff" transparent opacity={0.72} depthWrite={false} />
      </points>
    );
  }

  const cloudColor = mood === 'golden' ? '#ffd9b8' : '#f4f6f8';
  return (
    <group ref={cloudsRef} position={[0, 6.8, -11]}>
      {[
        [-5.2, 0.2, 0, 2.2],
        [-3.4, 0.65, -0.4, 1.8],
        [4.2, 0.5, -0.8, 2.4],
        [6.1, 0.1, -0.2, 1.6],
      ].map(([cx, cy, cz, cs], i) => (
        <mesh key={i} position={[cx, cy, cz]} scale={[cs * 1.6, cs * 0.48, 0.6]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshBasicMaterial color={cloudColor} transparent opacity={0.42} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// Camera controller combining cinematic opening glide, smooth GSAP transitions & free OrbitControls
const CameraRig: React.FC<{
  activePreset: CameraPresetId;
  exploreMode: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}> = ({ activePreset, exploreMode, reducedMotion, onReady }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const introPlayedRef = useRef(false);
  const tweenRef = useRef<gsap.core.Timeline | null>(null);
  const mouseOffset = useRef({ x: 0, y: 0 });

  // Track subtle mouse parallax outside explore mode
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseOffset.current.x = (e.clientX / window.innerWidth - 0.5) * 0.36;
      mouseOffset.current.y = (e.clientY / window.innerHeight - 0.5) * 0.16;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Cinematic opening arrival glide on mount
  useEffect(() => {
    if (introPlayedRef.current) return;
    introPlayedRef.current = true;
    const hero = CAMERA_PRESETS.hero;
    const controls = controlsRef.current;

    if (reducedMotion) {
      camera.position.set(...hero.position);
      if (controls) {
        controls.target.set(...hero.target);
        controls.update();
      }
      onReady();
      return;
    }

    // Start from a wider atmospheric street vantage point
    camera.position.set(1.35, 2.32, 9.2);
    const targetObj = { x: -0.25, y: 2.05, z: 0.4 };
    if (controls) {
      controls.target.set(targetObj.x, targetObj.y, targetObj.z);
      controls.update();
    }

    onReady();

    tweenRef.current?.kill();
    const tl = gsap.timeline();
    tl.to(camera.position, {
      x: hero.position[0],
      y: hero.position[1],
      z: hero.position[2],
      duration: 2.75,
      ease: 'power3.out',
    });
    tl.to(
      targetObj,
      {
        x: hero.target[0],
        y: hero.target[1],
        z: hero.target[2],
        duration: 2.75,
        ease: 'power3.out',
        onUpdate: () => {
          if (controls) {
            controls.target.set(targetObj.x, targetObj.y, targetObj.z);
            controls.update();
          }
        },
      },
      0
    );
    tweenRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [camera, onReady, reducedMotion]);

  // Smooth transition whenever preset changes OR when returning from Explore 3D mode
  const lastPresetRef = useRef<CameraPresetId>('hero');
  const prevExploreRef = useRef(exploreMode);
  useEffect(() => {
    const justExitedExplore = prevExploreRef.current && !exploreMode;
    prevExploreRef.current = exploreMode;
    if (activePreset === lastPresetRef.current && !justExitedExplore) return;
    lastPresetRef.current = activePreset;

    const p = CAMERA_PRESETS[activePreset];
    const controls = controlsRef.current;
    tweenRef.current?.kill();

    if (reducedMotion) {
      camera.position.set(...p.position);
      if (controls) {
        controls.target.set(...p.target);
        controls.update();
      }
      return;
    }

    const startTarget = controls
      ? { x: controls.target.x, y: controls.target.y, z: controls.target.z }
      : { x: 0, y: 1.4, z: 0 };

    const tl = gsap.timeline();
    tl.to(camera.position, {
      x: p.position[0],
      y: p.position[1],
      z: p.position[2],
      duration: 1.35,
      ease: 'power3.inOut',
    });
    tl.to(
      startTarget,
      {
        x: p.target[0],
        y: p.target[1],
        z: p.target[2],
        duration: 1.35,
        ease: 'power3.inOut',
        onUpdate: () => {
          if (controls) {
            controls.target.set(startTarget.x, startTarget.y, startTarget.z);
            controls.update();
          }
        },
      },
      0
    );
    tweenRef.current = tl;
  }, [activePreset, exploreMode, camera, reducedMotion]);

  // Subtle breathing parallax only when NOT in free explore mode
  useFrame((state) => {
    if (exploreMode || reducedMotion) return;
    const isTweening = tweenRef.current?.isActive();
    if (isTweening) return;
    const p = CAMERA_PRESETS[activePreset];
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      p.position[0] + mouseOffset.current.x,
      0.045
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      p.position[1] - mouseOffset.current.y,
      0.045
    );
    controlsRef.current?.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={exploreMode}
      enableDamping
      dampingFactor={0.07}
      enablePan={exploreMode}
      maxPolarAngle={Math.PI * 0.495}
      minPolarAngle={Math.PI * 0.14}
      minDistance={1.1}
      maxDistance={12.5}
      onStart={() => {
        // Immediately yield control to user drag/zoom
        tweenRef.current?.kill();
      }}
    />
  );
};

// Inner R3F Scene Graph
const SceneContent: React.FC<TeaStallSceneProps> = ({
  activePreset,
  lightingMood,
  rajuAction,
  exploreMode,
  showHotspots,
  reducedMotion,
  onSelectPreset,
  onRajuGreet,
  onSceneReady,
}) => {
  const textures = useMemo(() => createStallTextures(), []);
  useEffect(() => () => textures.dispose(), [textures]);

  const mood = MOOD_CONFIG[lightingMood];

  return (
    <>
      <color attach="background" args={[mood.bg]} />
      <fog attach="fog" args={[mood.fog, mood.fogNear, mood.fogFar]} />

      {/* Procedural studio/sky Environment (zero external HDR fetch failures!) */}
      <Environment resolution={128} frames={1} environmentIntensity={mood.envInt}>
        <Lightformer
          form="ring"
          intensity={1.6}
          color={mood.hemiSky}
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={20}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color={mood.sunColor}
          position={[8, 6, 8]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[10, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#d89d60"
          position={[-8, 3, -4]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[10, 4, 1]}
        />
      </Environment>

      {/* Main lighting rig tailored to Morning / Golden Hour / Evening */}
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiInt]} />
      <directionalLight
        castShadow
        position={mood.sunPos}
        intensity={mood.sunInt}
        color={mood.sunColor}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6}
        shadow-camera-bottom={-3}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {/* Gentle cool-warm street bounce fill */}
      <directionalLight position={[-6, 3.5, 4.5]} intensity={mood.fillInt} color="#cfe0f2" />

      {/* Interior warm tungsten tube & ceiling downlight */}
      <pointLight
        position={[0.7, 2.08, -2.05]}
        color="#fff0d4"
        intensity={mood.interiorTubeInt}
        distance={6.2}
        decay={1.8}
      />
      <pointLight
        position={[-1.08, 2.08, -0.78]}
        color="#ffe2b8"
        intensity={mood.interiorTubeInt * 0.85}
        distance={4.8}
        decay={1.9}
      />

      {/* Complete Reconstructed 3D Raju Tea Stall */}
      <ShopArchitecture textures={textures} reducedMotion={reducedMotion} />
      <ChaiCounter textures={textures} rajuAction={rajuAction} reducedMotion={reducedMotion} />
      <ShopInterior textures={textures} reducedMotion={reducedMotion} />
      <RajuCharacter
        textures={textures}
        action={rajuAction}
        reducedMotion={reducedMotion}
        onGreetClick={onRajuGreet}
      />
      <KitchenHelper textures={textures} reducedMotion={reducedMotion} />

      <AmbientDustMotes mood={lightingMood} reducedMotion={reducedMotion} />
      <SkyAtmosphere mood={lightingMood} reducedMotion={reducedMotion} />

      {/* Optional interactive 3D pins shown strictly in Explore mode */}
      {exploreMode &&
        showHotspots &&
        SHOP_HOTSPOTS.filter((spot) => {
          if (activePreset === 'shrine') return spot.id === 'shrine';
          if (activePreset === 'chai') return spot.id === 'chulha' || spot.id === 'granite';
          if (activePreset === 'raju') return spot.id === 'raju';
          if (activePreset === 'bench') return spot.id === 'bench';
          return spot.id !== 'shrine';
        }).map((spot) => (
          <Html
            key={spot.id}
            position={spot.position}
            center
            distanceFactor={7.2}
            zIndexRange={[16, 0]}
          >
            <button
              type="button"
              className="hotspot-pin"
              title={spot.detail}
              onClick={() => onSelectPreset(spot.preset)}
            >
              <span className="hotspot-dot" />
              {spot.label}
            </button>
          </Html>
        ))}

      <CameraRig
        activePreset={activePreset}
        exploreMode={exploreMode}
        reducedMotion={reducedMotion}
        onReady={onSceneReady}
      />
    </>
  );
};

// ErrorBoundary for graceful fallback if WebGL is unsupported or lost
class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <img src="./photos/shop-exterior.jpg" alt="Real exterior photograph of Raju Tea Stall" />
          <div className="webgl-fallback-badge">
            Interactive 3D view unavailable on this device — showing the real Raju Tea Stall photograph.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const TeaStallScene: React.FC<TeaStallSceneProps> = (props) => {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="webgl-fallback">
        <img src="./photos/shop-exterior.jpg" alt="Real exterior photograph of Raju Tea Stall" />
        <div className="webgl-fallback-badge">
          WebGL context paused — displaying the authentic photograph of Raju Tea Stall.
        </div>
      </div>
    );
  }

  return (
    <SceneErrorBoundary>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 40, near: 0.1, far: 70, position: [0.35, 1.88, 6.25] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
            props.onSceneReady();
          });
        }}
      >
        <SceneContent {...props} />
      </Canvas>
    </SceneErrorBoundary>
  );
};
