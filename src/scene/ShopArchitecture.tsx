import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StallTextures } from './textures';

interface ShopArchitectureProps {
  textures: StallTextures;
  reducedMotion: boolean;
}

interface GarlandSpec {
  points: THREE.Vector3[];
  count: number;
  scale?: number;
}

// Instanced marigold pom-pom garlands (authentic yellow, coral-red, green tufts!)
const MarigoldGarlands: React.FC<{ specs: GarlandSpec[] }> = ({ specs }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const items = useMemo(() => {
    const out: { pos: THREE.Vector3; color: THREE.Color; scale: number }[] = [];
    const palette = [
      new THREE.Color('#f0c229'), // bright marigold yellow
      new THREE.Color('#f0c229'),
      new THREE.Color('#d94b34'), // coral-red
      new THREE.Color('#d94b34'),
      new THREE.Color('#e88a28'), // warm saffron orange
      new THREE.Color('#4a7e4a'), // festive green accent puff
    ];
    let idx = 0;
    for (const spec of specs) {
      const curve = new THREE.CatmullRomCurve3(spec.points);
      for (let i = 0; i < spec.count; i++) {
        const t = spec.count === 1 ? 0.5 : i / (spec.count - 1);
        const pos = curve.getPoint(t);
        // Alternate pairs like real shop garlands
        const cIdx = Math.floor(idx / 2) % 5 === 4 && idx % 6 === 0
          ? 5
          : ((Math.floor(i / 2) + (idx % 3 === 0 ? 0 : 2)) % 4);
        const baseScale = spec.scale ?? 1;
        out.push({
          pos,
          color: palette[cIdx],
          scale: baseScale * (0.85 + ((i * 37) % 10) * 0.03),
        });
        idx++;
      }
    }
    return out;
  }, [specs]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    items.forEach((item, i) => {
      dummy.position.copy(item.pos);
      dummy.rotation.set((i * 1.1) % 3, (i * 0.7) % 3, 0);
      dummy.scale.set(item.scale, item.scale * 0.92, item.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, item.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.044, 1]} />
      <meshStandardMaterial roughness={0.92} metalness={0.0} />
    </instancedMesh>
  );
};

// Segmented realistic bamboo support pole
const BambooPole: React.FC<{
  position: [number, number, number];
  height: number;
  radius?: number;
  rotation?: [number, number, number];
}> = ({ position, height, radius = 0.036, rotation = [0, 0, 0] }) => {
  const nodes = useMemo(() => {
    const arr: number[] = [];
    const count = Math.max(2, Math.floor(height / 0.38));
    for (let i = 1; i < count; i++) {
      arr.push(-height / 2 + (i * height) / count);
    }
    return arr;
  }, [height]);

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.9, radius * 1.04, height, 10]} />
        <meshStandardMaterial color="#b09162" roughness={0.82} metalness={0.04} />
      </mesh>
      {nodes.map((ny, i) => (
        <mesh key={i} position={[0, ny, 0]} castShadow>
          <torusGeometry args={[radius * 0.98, 0.006, 6, 12]} />
          <meshStandardMaterial color="#7d613b" roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
};

// Background swaying green tree canopy rising behind the signboard (matching IMG_20261204_084328!)
const BackgroundTrees: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const canopyRef = useRef<THREE.Group>(null);
  const foliage = useMemo(
    () => [
      { pos: [-2.2, 4.9, -2.9] as [number, number, number], s: 1.5, c: '#486b3a' },
      { pos: [-1.1, 5.2, -3.2] as [number, number, number], s: 1.8, c: '#547b42' },
      { pos: [0.3, 5.4, -3.4] as [number, number, number], s: 2.0, c: '#4e733f' },
      { pos: [1.6, 5.1, -3.1] as [number, number, number], s: 1.6, c: '#5b8246' },
      { pos: [2.7, 4.8, -2.8] as [number, number, number], s: 1.4, c: '#466838' },
      { pos: [-3.4, 4.4, -2.4] as [number, number, number], s: 1.7, c: '#3f6132' },
      { pos: [0.9, 4.7, -2.7] as [number, number, number], s: 1.15, c: '#658b4e' },
      { pos: [-0.4, 4.6, -2.6] as [number, number, number], s: 1.1, c: '#5d8448' },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (reducedMotion || !canopyRef.current) return;
    canopyRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.65) * 0.015;
    canopyRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.45) * 0.04;
  });

  return (
    <group ref={canopyRef}>
      {/* Tree trunks behind the shop */}
      <mesh position={[-1.4, 2.8, -3.6]} rotation={[0.04, 0, -0.06]}>
        <cylinderGeometry args={[0.14, 0.22, 5.6, 8]} />
        <meshStandardMaterial color="#4e4033" roughness={0.95} />
      </mesh>
      <mesh position={[1.3, 2.9, -3.7]} rotation={[-0.03, 0, 0.08]}>
        <cylinderGeometry args={[0.12, 0.2, 5.8, 8]} />
        <meshStandardMaterial color="#4a3c30" roughness={0.95} />
      </mesh>
      {foliage.map((f, i) => (
        <mesh key={i} position={f.pos} scale={[f.s, f.s * 0.68, f.s * 0.72]}>
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial color={f.c} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
};

// Overhead utility wires draped cleanly above the signboard top edge
const OverheadWires: React.FC = () => {
  const wireGeometries = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.6, 4.18, 0.72),
      new THREE.Vector3(-1.4, 3.84, 0.68),
      new THREE.Vector3(0.4, 3.74, 0.66),
      new THREE.Vector3(2.2, 3.86, 0.68),
      new THREE.Vector3(4.8, 4.22, 0.72),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 4.02, 0.62),
      new THREE.Vector3(-0.8, 4.2, 0.58),
      new THREE.Vector3(1.5, 4.0, 0.6),
      new THREE.Vector3(4.2, 3.88, 0.64),
    ]);
    return [
      new THREE.TubeGeometry(c1, 28, 0.006, 5, false),
      new THREE.TubeGeometry(c2, 24, 0.005, 5, false),
    ];
  }, []);

  useEffect(() => {
    return () => wireGeometries.forEach((g) => g.dispose());
  }, [wireGeometries]);

  return (
    <group>
      {wireGeometries.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color="#1f1e1d" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
};

export const ShopArchitecture: React.FC<ShopArchitectureProps> = ({ textures, reducedMotion }) => {
  // All marigold garlands faithfully positioned across the 3 bays & vertical bamboo poles
  const garlandSpecs = useMemo<GarlandSpec[]>(
    () => [
      // Left bay vertical bamboo pole garland
      {
        points: [
          new THREE.Vector3(-2.52, 2.08, 0.28),
          new THREE.Vector3(-2.49, 1.48, 0.3),
          new THREE.Vector3(-2.5, 0.85, 0.31),
        ],
        count: 22,
        scale: 0.95,
      },
      // Left bay ceiling swag (visible over Raju's head in IMG_20261204_084339!)
      {
        points: [
          new THREE.Vector3(-2.35, 2.15, 0.22),
          new THREE.Vector3(-1.82, 1.84, 0.22),
          new THREE.Vector3(-1.26, 1.72, 0.2),
          new THREE.Vector3(-0.74, 1.88, 0.22),
          new THREE.Vector3(-0.18, 2.14, 0.24),
        ],
        count: 28,
        scale: 0.95,
      },
      // Secondary swag inside left bay (above Raju)
      {
        points: [
          new THREE.Vector3(-0.98, 2.14, 0.22),
          new THREE.Vector3(-0.62, 1.92, 0.22),
          new THREE.Vector3(-0.16, 2.16, 0.25),
        ],
        count: 14,
        scale: 0.88,
      },
      // Center bamboo pole wrapped vertically right next to chulha & kettle!
      {
        points: [
          new THREE.Vector3(-0.12, 2.18, 0.28),
          new THREE.Vector3(-0.08, 1.65, 0.3),
          new THREE.Vector3(-0.1, 1.18, 0.3),
          new THREE.Vector3(-0.08, 0.78, 0.31),
        ],
        count: 26,
        scale: 0.96,
      },
      // Middle doorway entrance swag
      {
        points: [
          new THREE.Vector3(-0.08, 2.12, 0.22),
          new THREE.Vector3(0.32, 1.86, 0.22),
          new THREE.Vector3(0.72, 2.12, 0.22),
        ],
        count: 16,
        scale: 0.92,
      },
      // Right bay inner hanging swag
      {
        points: [
          new THREE.Vector3(0.84, 2.08, 0.22),
          new THREE.Vector3(1.25, 1.84, 0.22),
          new THREE.Vector3(1.68, 2.06, 0.22),
          new THREE.Vector3(2.12, 1.86, 0.22),
          new THREE.Vector3(2.58, 2.08, 0.22),
        ],
        count: 26,
        scale: 0.88,
      },
      // Right edge bamboo vertical garland
      {
        points: [
          new THREE.Vector3(2.6, 2.08, 0.24),
          new THREE.Vector3(2.6, 1.5, 0.25),
          new THREE.Vector3(2.6, 0.92, 0.26),
        ],
        count: 20,
        scale: 0.92,
      },
    ],
    []
  );

  return (
    <group name="shop-architecture">
      {/* Ground plane — dry Kolkata street earth extending generously */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial
          map={textures.groundEarth}
          bumpMap={textures.groundBump}
          bumpScale={0.035}
          roughness={0.96}
          metalness={0.0}
        />
      </mesh>

      {/* Subtle darker ash & swept dust patch right in front of the coal chulha */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.78, 0.004, 0.88]} receiveShadow>
        <circleGeometry args={[0.72, 24]} />
        <meshStandardMaterial color="#6e6860" roughness={1} transparent opacity={0.62} />
      </mesh>

      {/* Interior concrete floor slab */}
      <mesh position={[0.05, 0.015, -1.25]} receiveShadow>
        <boxGeometry args={[5.45, 0.03, 3.25]} />
        <meshStandardMaterial
          map={textures.concrete}
          bumpMap={textures.concreteBump}
          bumpScale={0.012}
          color="#8f897e"
          roughness={0.92}
        />
      </mesh>

      {/* Small crumpled white polythene bag on ground (authentic subtle street cue) */}
      <mesh position={[-0.35, 0.04, 1.65]} rotation={[0.2, 0.7, 0.1]} scale={[1.2, 0.35, 0.9]} castShadow>
        <dodecahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial color="#e6e4de" roughness={0.65} />
      </mesh>

      {/* =================================================================
          INTERIOR WALLS & WARM PLYWOOD CEILING
         ================================================================= */}
      {/* Back interior wall — cream & peach patterned wallpaper */}
      <mesh position={[0.05, 1.28, -2.86]} receiveShadow>
        <boxGeometry args={[5.4, 2.56, 0.12]} />
        <meshStandardMaterial map={textures.interiorWallpaper} roughness={0.86} />
      </mesh>

      {/* Left interior wall */}
      <mesh position={[-2.62, 1.28, -1.32]} receiveShadow>
        <boxGeometry args={[0.12, 2.56, 3.16]} />
        <meshStandardMaterial map={textures.interiorWallpaper} roughness={0.88} />
      </mesh>

      {/* Right interior wall */}
      <mesh position={[2.7, 1.28, -1.32]} receiveShadow>
        <boxGeometry args={[0.12, 2.56, 3.16]} />
        <meshStandardMaterial map={textures.concrete} color="#9f978b" roughness={0.92} />
      </mesh>

      {/* Warm brown-ochre plywood drop ceiling */}
      <mesh position={[0.05, 2.5, -1.25]} receiveShadow>
        <boxGeometry args={[5.48, 0.08, 3.24]} />
        <meshStandardMaterial map={textures.plywoodCeiling} roughness={0.74} />
      </mesh>

      {/* Recessed ceiling access hatch (seen clearly in IMG_20261204_082456!) */}
      <mesh position={[0.25, 2.455, -1.55]}>
        <boxGeometry args={[0.92, 0.025, 0.72]} />
        <meshStandardMaterial color="#d2cfc8" roughness={0.6} />
      </mesh>
      <mesh position={[0.25, 2.46, -1.55]}>
        <boxGeometry args={[0.98, 0.02, 0.78]} />
        <meshStandardMaterial color="#402c1e" roughness={0.8} />
      </mesh>

      {/* Round recessed warm LED ceiling light */}
      <mesh position={[0.92, 2.455, -0.78]}>
        <cylinderGeometry args={[0.09, 0.09, 0.02, 20]} />
        <meshStandardMaterial color="#fff8e8" emissive="#fff0d0" emissiveIntensity={2.2} />
      </mesh>

      {/* Linear fluorescent tube light mounted over the back patterned wall & shrine */}
      <group position={[0.95, 2.16, -2.74]}>
        <mesh>
          <boxGeometry args={[1.18, 0.04, 0.05]} />
          <meshStandardMaterial color="#d8d6d0" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.02, 0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 1.12, 10]} />
          <meshStandardMaterial color="#ffffff" emissive="#fff6e6" emissiveIntensity={2.8} />
        </mesh>
      </group>

      {/* =================================================================
          EXTERIOR FACADE — SIGNBOARD, DARK TARP, 3 BLUE SHUTTERS
         ================================================================= */}
      {/* Full-width iconic "RAJU TEA SHOP · 9073720864" signboard */}
      <group position={[0.02, 3.08, 0.78]} rotation={[0.04, 0, 0]}>
        {/* Signboard backing frame */}
        <mesh castShadow receiveShadow position={[0, 0, -0.03]}>
          <boxGeometry args={[5.42, 1.14, 0.06]} />
          <meshStandardMaterial color="#25282c" roughness={0.78} metalness={0.25} />
        </mesh>
        {/* Front printed flex banner face */}
        <mesh receiveShadow position={[0, 0, 0.005]}>
          <planeGeometry args={[5.34, 1.08]} />
          <meshStandardMaterial
            map={textures.signboard}
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>
        {/* Two subtle wooden top mount brackets */}
        {[-1.8, 0, 1.8].map((bx, i) => (
          <mesh key={i} position={[bx, -0.58, -0.14]} castShadow>
            <boxGeometry args={[0.07, 0.14, 0.24]} />
            <meshStandardMaterial color="#4a3c2e" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Dark folded charcoal tarpaulin awning draped directly beneath the signboard */}
      <group position={[0.02, 2.38, 0.62]}>
        <mesh rotation={[0.24, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.62, 0.06, 1.12]} />
          <meshStandardMaterial
            map={textures.tarpaulin}
            bumpMap={textures.tarpaulinBump}
            bumpScale={0.04}
            roughness={0.84}
          />
        </mesh>
        {/* Rolled/ruffled front edge flap of tarp */}
        <mesh position={[0, -0.16, 0.56]} rotation={[0.08, 0, 0]} castShadow>
          <boxGeometry args={[5.66, 0.22, 0.05]} />
          <meshStandardMaterial
            map={textures.tarpaulin}
            bumpMap={textures.tarpaulinBump}
            bumpScale={0.035}
            roughness={0.88}
          />
        </mesh>
      </group>

      {/* Three hinged blue-framed tin shutters propped open upward */}
      {/* 1. Left wide sky-blue shutter over tea counter */}
      <group position={[-1.32, 2.08, 0.42]} rotation={[1.18, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.46, 0.96, 0.055]} />
          <meshStandardMaterial
            map={textures.corrugatedBlue}
            bumpMap={textures.corrugatedBump}
            bumpScale={0.024}
            roughness={0.5}
            metalness={0.34}
          />
        </mesh>
        {/* Blue wooden shutter frame trim */}
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[2.52, 0.075, 0.08]} />
          <meshStandardMaterial color="#4078aa" roughness={0.62} />
        </mesh>
        <mesh position={[-1.24, 0, 0]}>
          <boxGeometry args={[0.075, 0.96, 0.08]} />
          <meshStandardMaterial color="#4078aa" roughness={0.62} />
        </mesh>
        <mesh position={[1.24, 0, 0]}>
          <boxGeometry args={[0.075, 0.96, 0.08]} />
          <meshStandardMaterial color="#4078aa" roughness={0.62} />
        </mesh>
        {/* Middle hinge bar */}
        <mesh position={[0, 0, -0.032]}>
          <boxGeometry args={[0.05, 0.94, 0.03]} />
          <meshStandardMaterial color="#346590" roughness={0.65} />
        </mesh>
      </group>

      {/* 2. Right-center blue hinged shutter */}
      <group position={[1.28, 2.04, 0.4]} rotation={[1.16, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.9, 0.055]} />
          <meshStandardMaterial color="#3a72aa" roughness={0.52} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[1.14, 0.07, 0.08]} />
          <meshStandardMaterial color="#5892c6" roughness={0.6} />
        </mesh>
      </group>

      {/* 3. Far-right blue hinged shutter */}
      <group position={[2.32, 2.02, 0.4]} rotation={[1.16, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.88, 0.055]} />
          <meshStandardMaterial color="#366aa0" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.98, 0.07, 0.08]} />
          <meshStandardMaterial color="#5892c6" roughness={0.6} />
        </mesh>
      </group>

      {/* Diagonal support struts propping shutters upward */}
      <mesh position={[-0.14, 1.98, 0.58]} rotation={[0.58, 0, 0]}>
        <boxGeometry args={[0.045, 0.045, 0.76]} />
        <meshStandardMaterial color="#4078aa" roughness={0.7} />
      </mesh>
      <mesh position={[-2.5, 1.98, 0.58]} rotation={[0.58, 0, 0]}>
        <boxGeometry args={[0.045, 0.045, 0.76]} />
        <meshStandardMaterial color="#4078aa" roughness={0.7} />
      </mesh>

      {/* Bamboo Support Poles */}
      <BambooPole position={[-2.82, 1.32, 0.92]} height={2.75} radius={0.042} rotation={[0, 0, -0.05]} />
      <BambooPole position={[-2.54, 1.25, 0.26]} height={2.52} radius={0.036} />
      <BambooPole position={[-0.12, 1.25, 0.26]} height={2.52} radius={0.036} />
      <BambooPole position={[0.76, 1.26, -0.82]} height={2.54} radius={0.038} />
      <BambooPole position={[2.62, 1.25, 0.22]} height={2.52} radius={0.035} />

      {/* Festive Marigold Garlands */}
      <MarigoldGarlands specs={garlandSpecs} />

      {/* Middle entrance wooden partition board holding the pink bakery poster */}
      <group position={[0.76, 1.12, -0.32]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.06, 2.24, 1.12]} />
          <meshStandardMaterial color="#3c352f" roughness={0.86} />
        </mesh>
        {/* Pink laminated bakery poster facing the street/corridor */}
        <mesh position={[-0.034, -0.1, 0.26]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.58, 0.9]} />
          <meshStandardMaterial map={textures.bakeryPoster} roughness={0.42} />
        </mesh>
        {/* Opposite inner side poster copy seen in IMG_20261204_082456 */}
        <mesh position={[0.034, -0.1, 0.22]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.58, 0.9]} />
          <meshStandardMaterial map={textures.bakeryPoster} roughness={0.42} />
        </mesh>
      </group>

      {/* Low blue painted wooden shutter board leaning on far right wall */}
      <mesh position={[2.22, 0.36, 0.22]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.98, 0.72, 0.04]} />
        <meshStandardMaterial color="#2f6ea8" roughness={0.65} />
      </mesh>

      {/* Small blue/white hanging stall tag on far-left bamboo pole (like "13.5" tag) */}
      <mesh position={[-2.94, 1.98, 1.02]} rotation={[0, 0.35, 0.06]} castShadow>
        <boxGeometry args={[0.24, 0.24, 0.016]} />
        <meshStandardMaterial color="#73b8df" roughness={0.55} />
      </mesh>

      {/* =================================================================
          NEIGHBORING STREET CONTEXT (Textured tarp awning, brick stacks, trees)
         ================================================================= */}
      {/* Left neighboring stall dark tarp & wooden posts */}
      <mesh position={[-3.72, 1.55, -0.08]} rotation={[0, 0.14, -0.12]} receiveShadow>
        <boxGeometry args={[1.65, 2.25, 2.5]} />
        <meshStandardMaterial
          map={textures.tarpaulin}
          bumpMap={textures.tarpaulinBump}
          bumpScale={0.04}
          roughness={0.94}
        />
      </mesh>
      {/* Left grey metal waste bin peeking into street corner */}
      <mesh position={[-3.42, 0.36, 1.48]} rotation={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.42, 0.72, 0.42]} />
        <meshStandardMaterial
          map={textures.concrete}
          color="#7f7e78"
          roughness={0.78}
          metalness={0.35}
        />
      </mesh>

      {/* Right neighboring textured masonry brick stack & weathered concrete wall */}
      <group position={[3.82, 0, -0.92]}>
        {[0, 0.18, 0.36, 0.54, 0.72].map((by, row) => (
          <mesh key={row} position={[(row % 2) * 0.05, by + 0.09, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.16, 0.88]} />
            <meshStandardMaterial
              map={textures.concrete}
              color={row % 2 === 0 ? '#9c6248' : '#a96c50'}
              roughness={0.95}
            />
          </mesh>
        ))}
      </group>
      <mesh position={[4.15, 2.1, -1.65]} receiveShadow>
        <boxGeometry args={[0.45, 4.2, 3.6]} />
        <meshStandardMaterial
          map={textures.concrete}
          color="#d8d1c5"
          roughness={0.92}
        />
      </mesh>

      {/* Subtle overhead utility wires */}
      <OverheadWires />

      {/* Background swaying green trees */}
      <BackgroundTrees reducedMotion={reducedMotion} />
    </group>
  );
};
