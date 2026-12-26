import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StallTextures } from './textures';
import type { RajuAction } from '../data/stallData';

interface ChaiCounterProps {
  textures: StallTextures;
  rajuAction: RajuAction;
  reducedMotion: boolean;
}

// Rising soft animated steam puffs above boiling chai degchi & aluminum kettle
const SteamSystem: React.FC<{
  texture: THREE.CanvasTexture;
  origin: [number, number, number];
  count?: number;
  spread?: number;
  height?: number;
  reducedMotion: boolean;
}> = ({ texture, origin, count = 14, spread = 0.14, height = 0.85, reducedMotion }) => {
  const groupRef = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        phase: i / count,
        speed: 0.24 + ((i * 19) % 10) * 0.018,
        driftX: (((i * 37) % 100) / 100 - 0.5) * spread,
        driftZ: (((i * 61) % 100) / 100 - 0.5) * spread,
        baseScale: 0.16 + ((i * 13) % 7) * 0.032,
      })),
    [count, spread]
  );

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = reducedMotion ? 0.5 : clock.getElapsedTime();
    group.children.forEach((child, i) => {
      const s = seeds[i];
      const life = (t * s.speed + s.phase) % 1;
      const sprite = child as THREE.Sprite;
      sprite.position.set(
        s.driftX * (0.6 + life * 1.4) + Math.sin(t * 0.8 + i) * 0.035 * life,
        life * height,
        s.driftZ * (0.6 + life * 1.2)
      );
      const scale = s.baseScale * (0.65 + life * 1.65);
      sprite.scale.set(scale, scale, 1);
      const mat = sprite.material as THREE.SpriteMaterial;
      mat.opacity = Math.sin(life * Math.PI) * 0.34;
    });
  });

  return (
    <group ref={groupRef} position={origin}>
      {seeds.map((_, i) => (
        <sprite key={i}>
          <spriteMaterial
            map={texture}
            transparent
            depthWrite={false}
            opacity={0.22}
            color="#f6efe5"
          />
        </sprite>
      ))}
    </group>
  );
};

// Classic Indian terracotta Bhar (kulhad) clay cup using LatheGeometry
export const BharCup: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => {
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.026, 0.0),
      new THREE.Vector2(0.036, 0.056),
      new THREE.Vector2(0.038, 0.062),
      new THREE.Vector2(0.032, 0.062),
      new THREE.Vector2(0.024, 0.01),
      new THREE.Vector2(0.0, 0.01),
    ];
    return new THREE.LatheGeometry(pts, 18);
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh position={position} scale={scale} geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color="#d29a72" roughness={0.92} metalness={0.02} />
    </mesh>
  );
};

// Weathered aluminum kettle (LatheGeometry body + curved TubeGeometry spout + riveted handle)
const AluminumKettle: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({ position, rotation = [0, 0, 0] }) => {
  const { bodyGeo, spoutGeo, handleGeo } = useMemo(() => {
    const bodyPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.115, 0.0),
      new THREE.Vector2(0.138, 0.045),
      new THREE.Vector2(0.132, 0.11),
      new THREE.Vector2(0.1, 0.165),
      new THREE.Vector2(0.072, 0.18),
      new THREE.Vector2(0.072, 0.196),
      new THREE.Vector2(0.0, 0.196),
    ];
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.11, 0.075, 0),
      new THREE.Vector3(0.165, 0.095, 0),
      new THREE.Vector3(0.185, 0.165, 0),
      new THREE.Vector3(0.205, 0.192, 0),
    ]);
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.088, 0.165, 0),
      new THREE.Vector3(-0.09, 0.255, 0),
      new THREE.Vector3(0.0, 0.285, 0),
      new THREE.Vector3(0.088, 0.255, 0),
      new THREE.Vector3(0.088, 0.165, 0),
    ]);
    return {
      bodyGeo: new THREE.LatheGeometry(bodyPts, 28),
      spoutGeo: new THREE.TubeGeometry(spoutCurve, 16, 0.022, 12, false),
      handleGeo: new THREE.TubeGeometry(handleCurve, 20, 0.011, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      spoutGeo.dispose();
      handleGeo.dispose();
    };
  }, [bodyGeo, spoutGeo, handleGeo]);

  return (
    <group position={position} rotation={rotation}>
      {/* Kettle body */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#c9c2b2" roughness={0.34} metalness={0.82} />
      </mesh>
      {/* Scorched coal patina band around lower belly */}
      <mesh position={[0, 0.048, 0]}>
        <cylinderGeometry args={[0.136, 0.122, 0.075, 24, 1, true]} />
        <meshStandardMaterial
          color="#4f4030"
          roughness={0.78}
          metalness={0.38}
          transparent
          opacity={0.58}
        />
      </mesh>
      {/* Lid dome + knob */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.076, 0.018, 22]} />
        <meshStandardMaterial color="#cfc8b8" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.222, 0]} castShadow>
        <sphereGeometry args={[0.017, 12, 12]} />
        <meshStandardMaterial color="#b5afa0" roughness={0.32} metalness={0.82} />
      </mesh>
      {/* Spout */}
      <mesh geometry={spoutGeo} castShadow>
        <meshStandardMaterial color="#c6bfb0" roughness={0.36} metalness={0.8} />
      </mesh>
      {/* Top loop handle */}
      <mesh geometry={handleGeo} castShadow>
        <meshStandardMaterial color="#d2ccc0" roughness={0.42} metalness={0.7} />
      </mesh>
    </group>
  );
};

// Boiling milk-chai degchi (patila) with scorched brass/aluminum base & animated steel ladle
const BoilingDegchi: React.FC<{
  position: [number, number, number];
  isStirring: boolean;
  reducedMotion: boolean;
}> = ({ position, isStirring, reducedMotion }) => {
  const ladleRef = useRef<THREE.Group>(null);
  const liquidRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ladleRef.current && !reducedMotion) {
      if (isStirring) {
        ladleRef.current.rotation.z = -0.22 + Math.sin(t * 4.2) * 0.14;
        ladleRef.current.rotation.x = Math.cos(t * 4.2) * 0.14;
      } else {
        ladleRef.current.rotation.z = -0.22 + Math.sin(t * 0.9) * 0.015;
        ladleRef.current.rotation.x = 0.05;
      }
    }
    if (liquidRef.current && !reducedMotion) {
      liquidRef.current.position.y = 0.135 + Math.sin(t * 5.2) * 0.0025;
    }
  });

  return (
    <group position={position}>
      {/* Outer weathered brass-aluminum boiling pot */}
      <mesh position={[0, 0.105, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.175, 0.162, 0.21, 32, 1, true]} />
        <meshStandardMaterial
          color="#b29a72"
          roughness={0.48}
          metalness={0.72}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Scorched bottom band */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.17, 0.165, 0.08, 32, 1, true]} />
        <meshStandardMaterial color="#3c3024" roughness={0.86} metalness={0.3} transparent opacity={0.68} />
      </mesh>
      {/* Rounded flared brass lip */}
      <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.175, 0.01, 10, 32]} />
        <meshStandardMaterial color="#cca86c" roughness={0.32} metalness={0.84} />
      </mesh>
      {/* Pot bottom disk */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.162, 24]} />
        <meshStandardMaterial color="#2f261e" roughness={0.88} />
      </mesh>
      {/* Long angled metal pot handle pointing back-right */}
      <mesh position={[0.2, 0.22, -0.18]} rotation={[0.55, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.016, 0.34, 8]} />
        <meshStandardMaterial color="#8f9c92" roughness={0.55} metalness={0.65} />
      </mesh>
      {/* Simmering milky chai surface */}
      <mesh ref={liquidRef} position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.166, 28]} />
        <meshStandardMaterial color="#ede1d0" roughness={0.18} metalness={0.08} />
      </mesh>
      {/* Steel stirring ladle resting inside pot */}
      <group ref={ladleRef} position={[0.02, 0.14, 0.01]} rotation={[0.05, 0, -0.22]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.006, 0.005, 0.34, 8]} />
          <meshStandardMaterial color="#d6d8d4" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.032, 12, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
          <meshStandardMaterial color="#d0d2cc" roughness={0.25} metalness={0.88} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

export const ChaiCounter: React.FC<ChaiCounterProps> = ({
  textures,
  rajuAction,
  reducedMotion,
}) => {
  const fanBladeRef = useRef<THREE.Group>(null);
  const coalLightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fanBladeRef.current && !reducedMotion) {
      fanBladeRef.current.rotation.z = t * 14;
    }
    if (coalLightRef.current && !reducedMotion) {
      coalLightRef.current.intensity = 1.15 + Math.sin(t * 7.5) * 0.22 + Math.sin(t * 13.1) * 0.1;
    }
  });

  return (
    <group name="chai-counter">
      {/* Main left concrete counter lower base */}
      <mesh position={[-1.68, 0.4, -0.08]} castShadow receiveShadow>
        <boxGeometry args={[1.66, 0.8, 0.78]} />
        <meshStandardMaterial
          map={textures.concrete}
          bumpMap={textures.concreteBump}
          bumpScale={0.02}
          roughness={0.92}
        />
      </mesh>

      {/* Hanging PhonePe-style UPI QR payment card on left outer edge */}
      <mesh position={[-2.42, 0.92, 0.34]} rotation={[0, 0.08, 0.02]} castShadow>
        <boxGeometry args={[0.14, 0.2, 0.01]} />
        <meshStandardMaterial map={textures.qrCard} roughness={0.38} />
      </mesh>

      {/* Green speckled granite/terrazzo countertop slab (exact visual signature!) */}
      <mesh position={[-1.62, 0.825, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.055, 0.68]} />
        <meshStandardMaterial
          map={textures.granite}
          roughnessMap={textures.graniteRough}
          roughness={0.32}
          metalness={0.14}
        />
      </mesh>

      {/* Concrete coal-fired chulha stove block protruding forward on right side */}
      <group position={[-0.66, 0, 0.24]}>
        {/* Left side pillar */}
        <mesh position={[-0.36, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.8, 0.76]} />
          <meshStandardMaterial
            map={textures.concrete}
            bumpMap={textures.concreteBump}
            bumpScale={0.022}
            roughness={0.94}
          />
        </mesh>
        {/* Center divider wall */}
        <mesh position={[0.02, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.11, 0.8, 0.74]} />
          <meshStandardMaterial map={textures.concrete} roughness={0.95} />
        </mesh>
        {/* Right side pillar */}
        <mesh position={[0.38, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.16, 0.8, 0.76]} />
          <meshStandardMaterial map={textures.concrete} roughness={0.94} />
        </mesh>
        {/* Back wall behind stove */}
        <mesh position={[0, 0.4, -0.32]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.8, 0.14]} />
          <meshStandardMaterial map={textures.concrete} roughness={0.95} />
        </mesh>
        {/* Top slab spanning chulha */}
        <mesh position={[0, 0.71, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.18, 0.78]} />
          <meshStandardMaterial
            map={textures.concrete}
            bumpMap={textures.concreteBump}
            bumpScale={0.02}
            color="#beb6a8"
            roughness={0.92}
          />
        </mesh>
        {/* Dark soot recessed interior inside left firebox cavity */}
        <mesh position={[-0.17, 0.24, -0.02]}>
          <boxGeometry args={[0.26, 0.46, 0.56]} />
          <meshStandardMaterial color="#1f1a16" roughness={1} />
        </mesh>
        {/* Ash & glowing live charcoal embers */}
        <mesh position={[-0.18, 0.06, 0.22]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.22, 16]} />
          <meshStandardMaterial color="#6e6963" roughness={1} />
        </mesh>
        {[
          [-0.22, 0.07, 0.12],
          [-0.14, 0.08, 0.08],
          [-0.18, 0.07, 0.0],
          [-0.25, 0.08, 0.04],
          [-0.11, 0.07, 0.15],
        ].map(([ex, ey, ez], i) => (
          <mesh key={i} position={[ex, ey, ez]}>
            <dodecahedronGeometry args={[0.036, 0]} />
            <meshStandardMaterial
              color="#2b1810"
              emissive={i % 2 === 0 ? '#ff5a14' : '#d93608'}
              emissiveIntensity={1.6}
              roughness={0.95}
            />
          </mesh>
        ))}
        {/* Flickering warm orange firebox glow */}
        <pointLight
          ref={coalLightRef}
          position={[-0.18, 0.18, 0.28]}
          color="#ff7428"
          intensity={1.15}
          distance={2.2}
          decay={2}
        />

        {/* Circular dusty exhaust blower fan in right opening (exact detail from IMG_20261204_084328!) */}
        <group position={[0.2, 0.24, 0.24]}>
          {/* Cloth pad beneath fan */}
          <mesh position={[0, -0.17, 0.02]}>
            <boxGeometry args={[0.28, 0.05, 0.22]} />
            <meshStandardMaterial color="#8e7468" roughness={0.95} />
          </mesh>
          {/* Outer protective wire guard ring */}
          <mesh>
            <torusGeometry args={[0.145, 0.01, 8, 24]} />
            <meshStandardMaterial color="#7d7468" roughness={0.62} metalness={0.65} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.105, 0.005, 6, 20]} />
            <meshStandardMaterial color="#6e655a" roughness={0.65} metalness={0.6} />
          </mesh>
          {/* Spinning fan blades */}
          <group ref={fanBladeRef}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.02, 12]} />
              <meshStandardMaterial color="#5c5349" roughness={0.6} metalness={0.7} />
            </mesh>
            {[0, 1, 2].map((b) => (
              <mesh
                key={b}
                rotation={[0, 0, (b * Math.PI * 2) / 3]}
                position={[
                  Math.cos((b * Math.PI * 2) / 3) * 0.065,
                  Math.sin((b * Math.PI * 2) / 3) * 0.065,
                  0,
                ]}
              >
                <boxGeometry args={[0.095, 0.042, 0.008]} />
                <meshStandardMaterial color="#685e52" roughness={0.72} metalness={0.5} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Weathered tin ash/fuel canister resting left of the chulha */}
        <mesh position={[-0.64, 0.2, 0.14]} rotation={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.4, 0.24]} />
          <meshStandardMaterial color="#6e5746" roughness={0.86} metalness={0.45} />
        </mesh>
      </group>

      {/* =================================================================
          UTENSILS ON CHULHA & GREEN GRANITE COUNTERTOP
         ================================================================= */}
      {/* Main Boiling Milk Chai Degchi */}
      <BoilingDegchi
        position={[-0.78, 0.8, 0.26]}
        isStirring={rajuAction === 'stir'}
        reducedMotion={reducedMotion}
      />

      {/* Rising steam above the boiling degchi */}
      <SteamSystem
        texture={textures.steamSprite}
        origin={[-0.78, 1.0, 0.26]}
        count={16}
        spread={0.18}
        height={0.92}
        reducedMotion={reducedMotion}
      />

      {/* Classic weathered aluminum tea kettle (hides on counter when Raju lifts it to pour!) */}
      {rajuAction !== 'pour' && (
        <>
          <AluminumKettle position={[-0.38, 0.8, 0.18]} rotation={[0, 0.45, 0]} />
          <SteamSystem
            texture={textures.steamSprite}
            origin={[-0.22, 1.01, 0.1]}
            count={8}
            spread={0.08}
            height={0.52}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* White/cream enameled pouring mug with dark rim */}
      <group position={[-1.24, 0.853, 0.08]}>
        <mesh position={[0, 0.068, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.056, 0.05, 0.136, 20]} />
          <meshStandardMaterial color="#ede6d6" roughness={0.34} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.136, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.056, 0.004, 8, 20]} />
          <meshStandardMaterial color="#4e3d2e" roughness={0.72} />
        </mesh>
        <mesh position={[0.06, 0.072, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.036, 0.007, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#dcd4c4" roughness={0.4} />
        </mesh>
      </group>

      {/* Lime-green plastic tea strainer resting on small steel dish */}
      <group position={[-1.4, 0.853, 0.04]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.008, 0]}>
          <cylinderGeometry args={[0.064, 0.058, 0.014, 18]} />
          <meshStandardMaterial color="#c8ccca" roughness={0.35} metalness={0.8} />
        </mesh>
        {/* Green mesh strainer rim */}
        <mesh position={[0, 0.025, 0]} castShadow>
          <cylinderGeometry args={[0.052, 0.044, 0.028, 18]} />
          <meshStandardMaterial color="#58c448" roughness={0.48} />
        </mesh>
        <mesh position={[-0.08, 0.032, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.009, 0.007, 0.095, 8]} />
          <meshStandardMaterial color="#58c448" roughness={0.48} />
        </mesh>
      </group>

      {/* Brushed steel tumbler / tall chai glass */}
      <mesh position={[-1.82, 0.908, 0.22]} castShadow receiveShadow>
        <cylinderGeometry args={[0.046, 0.036, 0.11, 20]} />
        <meshStandardMaterial color="#cfd2d4" roughness={0.24} metalness={0.9} />
      </mesh>
      {/* Two small steel measuring cups */}
      <mesh position={[-1.62, 0.882, 0.06]} castShadow>
        <cylinderGeometry args={[0.03, 0.025, 0.058, 16]} />
        <meshStandardMaterial color="#c8ccce" roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[-1.53, 0.882, 0.04]} castShadow>
        <cylinderGeometry args={[0.028, 0.024, 0.058, 16]} />
        <meshStandardMaterial color="#c8ccce" roughness={0.28} metalness={0.88} />
      </mesh>

      {/* Authentic terracotta bhar (kulhad) cups on speckled granite slab */}
      <BharCup position={[-1.71, 0.853, 0.18]} />
      <BharCup position={[-1.56, 0.853, -0.08]} scale={0.92} />
      <BharCup position={[-1.92, 0.853, 0.04]} scale={0.95} />
      {/* Mini nested stack of bhar cups ready for morning rush */}
      <BharCup position={[-2.06, 0.853, -0.14]} scale={0.92} />
      <BharCup position={[-2.06, 0.892, -0.14]} scale={0.92} />
      <BharCup position={[-2.06, 0.931, -0.14]} scale={0.92} />

      {/* Grey plastic crate tucked behind left counter holding small shop calculator */}
      <group position={[-1.88, 0.42, -0.62]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.24, 0.3]} />
          <meshStandardMaterial color="#484b4f" roughness={0.78} />
        </mesh>
        <mesh position={[0.04, 0.13, 0.04]} rotation={[-0.25, 0.18, 0]} castShadow>
          <boxGeometry args={[0.13, 0.018, 0.17]} />
          <meshStandardMaterial color="#2c2e33" roughness={0.48} />
        </mesh>
        <mesh position={[0.04, 0.142, 0.0]} rotation={[-Math.PI / 2 - 0.25, 0, 0.18]}>
          <planeGeometry args={[0.095, 0.036]} />
          <meshStandardMaterial color="#7e9478" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};
