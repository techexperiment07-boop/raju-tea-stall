import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StallTextures } from './textures';

interface ShopInteriorProps {
  textures: StallTextures;
  reducedMotion: boolean;
}

// Weathered wooden bench used both inside & outside the shop
const WoodenBench: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  length?: number;
  width?: number;
  textures: StallTextures;
}> = ({ position, rotation = [0, 0, 0], length = 1.56, width = 0.34, textures }) => (
  <group position={position} rotation={rotation}>
    {/* Top plank */}
    <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, 0.042, length]} />
      <meshStandardMaterial
        map={textures.woodPlank}
        bumpMap={textures.woodBump}
        bumpScale={0.015}
        roughness={0.86}
      />
    </mesh>
    {/* Four angled sturdy legs */}
    {[
      [-width * 0.34, 0.21, -length * 0.36],
      [width * 0.34, 0.21, -length * 0.36],
      [-width * 0.34, 0.21, length * 0.36],
      [width * 0.34, 0.21, length * 0.36],
    ].map(([lx, ly, lz], i) => (
      <mesh
        key={i}
        position={[lx, ly, lz]}
        rotation={[0, 0, lx < 0 ? -0.07 : 0.07]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.048, 0.44, 0.056]} />
        <meshStandardMaterial map={textures.woodPlank} roughness={0.9} />
      </mesh>
    ))}
    {/* Side braces */}
    {[-length * 0.36, length * 0.36].map((bz, i) => (
      <mesh key={i} position={[0, 0.14, bz]} castShadow>
        <boxGeometry args={[width * 0.82, 0.042, 0.042]} />
        <meshStandardMaterial map={textures.woodPlank} roughness={0.9} />
      </mesh>
    ))}
  </group>
);

// Green glass soda bottles instanced inside the blue bottle crate
const BottleCrate: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  textures: StallTextures;
}> = ({ position, rotation = [0, 0, 0], textures }) => {
  const bottlesRef = useRef<THREE.InstancedMesh>(null);
  const count = 20;

  useEffect(() => {
    const mesh = bottlesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        dummy.position.set(-0.14 + c * 0.07, 0.14, -0.105 + r * 0.07);
        dummy.updateMatrix();
        mesh.setMatrixAt(i++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={position} rotation={rotation}>
      {/* Crate body */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.18, 0.32]} />
        <meshStandardMaterial map={textures.bottleCrateSide} roughness={0.62} />
      </mesh>
      {/* Bottles inside */}
      <instancedMesh ref={bottlesRef} args={[undefined, undefined, count]} castShadow>
        <cylinderGeometry args={[0.018, 0.025, 0.22, 8]} />
        <meshStandardMaterial
          color="#24633a"
          roughness={0.14}
          metalness={0.28}
          transparent
          opacity={0.84}
        />
      </instancedMesh>
    </group>
  );
};

// Wall-mounted electric fan strapped to the bamboo pole (seen in IMG_20261204_084250 & 082456!)
const WallFan: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  reducedMotion: boolean;
}> = ({ position, rotation = [0, 0, 0], reducedMotion }) => {
  const headRef = useRef<THREE.Group>(null);
  const bladesRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (bladesRef.current) bladesRef.current.rotation.z = t * 18;
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.72) * 0.48;
  });

  return (
    <group position={position} rotation={rotation}>
      {/* White wall mount bracket */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.09, 0.24, 0.08]} />
        <meshStandardMaterial color="#d8d6cf" roughness={0.55} />
      </mesh>
      <group ref={headRef} position={[0, 0.06, 0.12]}>
        {/* Motor housing */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.052, 0.12, 14]} />
          <meshStandardMaterial color="#e0ded8" roughness={0.48} />
        </mesh>
        {/* Outer cage */}
        <mesh position={[0, 0, 0.09]}>
          <torusGeometry args={[0.21, 0.008, 8, 28]} />
          <meshStandardMaterial color="#9c9388" roughness={0.55} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.11]}>
          <torusGeometry args={[0.14, 0.005, 6, 22]} />
          <meshStandardMaterial color="#8c8378" roughness={0.58} metalness={0.45} />
        </mesh>
        {/* Spinning blades */}
        <group ref={bladesRef} position={[0, 0, 0.08]}>
          {[0, 1, 2].map((b) => (
            <mesh
              key={b}
              rotation={[0.2, 0, (b * Math.PI * 2) / 3]}
              position={[
                Math.cos((b * Math.PI * 2) / 3) * 0.09,
                Math.sin((b * Math.PI * 2) / 3) * 0.09,
                0,
              ]}
            >
              <boxGeometry args={[0.135, 0.062, 0.006]} />
              <meshStandardMaterial color="#c8c4bc" roughness={0.45} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

// LPG Gas Cylinder (authentic red/maroon weathered cylinder)
const LpgCylinder: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.155, 0.155, 0.48, 20]} />
      <meshStandardMaterial color="#8e4f42" roughness={0.78} metalness={0.28} />
    </mesh>
    <mesh position={[0, 0.52, 0]} scale={[1, 0.45, 1]}>
      <sphereGeometry args={[0.155, 20, 12]} />
      <meshStandardMaterial color="#86493c" roughness={0.8} metalness={0.28} />
    </mesh>
    {/* Top steel ring guard */}
    <mesh position={[0, 0.62, 0]}>
      <cylinderGeometry args={[0.095, 0.095, 0.1, 16, 1, true]} />
      <meshStandardMaterial color="#6e3d32" roughness={0.78} side={THREE.DoubleSide} />
    </mesh>
    {/* Base skirt */}
    <mesh position={[0, 0.04, 0]}>
      <cylinderGeometry args={[0.128, 0.135, 0.08, 16]} />
      <meshStandardMaterial color="#6c3d34" roughness={0.84} />
    </mesh>
  </group>
);

// Translucent plastic supply bag hanging from the interior bamboo pole
const HangingSupplyBag: React.FC<{
  position: [number, number, number];
  reducedMotion: boolean;
}> = ({ position, reducedMotion }) => {
  const bagRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (reducedMotion || !bagRef.current) return;
    const t = clock.getElapsedTime();
    bagRef.current.rotation.z = Math.sin(t * 0.95) * 0.055;
    bagRef.current.rotation.x = Math.cos(t * 0.72) * 0.03;
  });

  return (
    <group ref={bagRef} position={position}>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.008, 0.02, 0.1, 6]} />
        <meshStandardMaterial color="#e6e4de" transparent opacity={0.62} roughness={0.48} />
      </mesh>
      <mesh position={[0, -0.2, 0]} scale={[0.92, 1.15, 0.65]} castShadow>
        <dodecahedronGeometry args={[0.11, 1]} />
        <meshStandardMaterial color="#ece9e2" transparent opacity={0.76} roughness={0.42} />
      </mesh>
    </group>
  );
};

export const ShopInterior: React.FC<ShopInteriorProps> = ({ textures, reducedMotion }) => {
  return (
    <group name="shop-interior">
      {/* =================================================================
          LEFT BAY INTERIOR — Orange-Trimmed Glass Display Cabinet & Sachets
         ================================================================= */}
      <group position={[-2.38, 1.04, -0.95]} rotation={[0, Math.PI / 2, 0]}>
        {/* Wooden cabinet body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.88, 0.34]} />
          <meshStandardMaterial map={textures.cabinetBack} roughness={0.7} />
        </mesh>
        {/* Front glass pane */}
        <mesh position={[0, 0, 0.175]}>
          <planeGeometry args={[1.34, 0.84]} />
          <meshStandardMaterial
            color="#e8eff2"
            transparent
            opacity={0.22}
            roughness={0.1}
            metalness={0.22}
          />
        </mesh>
        {/* Orange painted border trim (iconic detail in IMG_20261204_084339!) */}
        <mesh position={[0, 0.44, 0.17]}>
          <boxGeometry args={[1.4, 0.04, 0.03]} />
          <meshStandardMaterial color="#d46224" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.44, 0.17]}>
          <boxGeometry args={[1.4, 0.04, 0.03]} />
          <meshStandardMaterial color="#d46224" roughness={0.55} />
        </mesh>
        {/* Top biscuit jars */}
        {[-0.4, -0.1, 0.2, 0.48].map((jx, i) => (
          <mesh key={i} position={[jx, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.088, 0.24, 12]} />
            <meshStandardMaterial
              color={i === 1 ? '#e2c48c' : '#d8bfa0'}
              transparent
              opacity={0.78}
              roughness={0.24}
              metalness={0.1}
            />
          </mesh>
        ))}
      </group>

      {/* Hanging snack sachet strips behind Raju (red, blue, yellow) */}
      <group position={[-1.12, 1.72, -1.32]}>
        {[
          { x: -0.46, tex: textures.sachetBlue },
          { x: -0.28, tex: textures.sachetRed },
          { x: -0.08, tex: textures.sachetYellow },
          { x: 0.1, tex: textures.sachetRed },
          { x: 0.28, tex: textures.sachetRed },
        ].map((s, i) => (
          <mesh key={i} position={[s.x, 0, i * 0.015]} castShadow>
            <planeGeometry args={[0.14, 0.72]} />
            <meshStandardMaterial map={s.tex} roughness={0.42} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>

      {/* Back wooden shelving unit with canisters */}
      <group position={[-1.45, 0.92, -2.54]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.82, 1.56, 0.48]} />
          <meshStandardMaterial map={textures.woodPlank} roughness={0.86} />
        </mesh>
        {[-0.55, -0.18, 0.22, 0.58].map((cx, i) => (
          <mesh key={i} position={[cx, 0.88, 0.08]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.22, 14]} />
            <meshStandardMaterial color="#c8ccce" roughness={0.3} metalness={0.84} />
          </mesh>
        ))}
      </group>

      {/* =================================================================
          BACK RIGHT KITCHEN & BLUE SHRINE (Faithful to IMG_20261204_082456!)
         ================================================================= */}
      {/* Blue wooden household mandir / shrine mounted on rear patterned wall */}
      <group position={[0.92, 1.56, -2.62]}>
        {/* Shrine cabinet */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.54, 0.6, 0.28]} />
          <meshStandardMaterial color="#1f4da6" roughness={0.5} />
        </mesh>
        {/* Warm recessed interior niche with inner carved arch frame */}
        <mesh position={[0, -0.02, 0.142]}>
          <planeGeometry args={[0.4, 0.44]} />
          <meshStandardMaterial color="#7a1e18" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.01, 0.145]}>
          <planeGeometry args={[0.32, 0.36]} />
          <meshStandardMaterial
            color="#c88a42"
            emissive="#ff9f40"
            emissiveIntensity={0.48}
            roughness={0.72}
          />
        </mesh>
        {/* Sacred framed portrait silhouette & brass diya */}
        <mesh position={[0, 0.03, 0.148]}>
          <boxGeometry args={[0.18, 0.22, 0.012]} />
          <meshStandardMaterial color="#f2cf7e" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.03, 0.155]}>
          <boxGeometry args={[0.14, 0.18, 0.008]} />
          <meshStandardMaterial color="#5c2820" roughness={0.65} />
        </mesh>
        {/* Tiny brass diya flame at bottom */}
        <mesh position={[0, -0.14, 0.17]}>
          <cylinderGeometry args={[0.028, 0.02, 0.018, 12]} />
          <meshStandardMaterial color="#d4a040" roughness={0.28} metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.115, 0.17]}>
          <coneGeometry args={[0.012, 0.036, 8]} />
          <meshStandardMaterial color="#fff0b8" emissive="#ffaa22" emissiveIntensity={2.8} />
        </mesh>
        {/* Triangular decorative crown */}
        <mesh position={[0, 0.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.36, 0.16, 4]} />
          <meshStandardMaterial color="#2a5ec0" roughness={0.48} />
        </mesh>
        {/* Mini marigold tufts inside shrine corners */}
        <mesh position={[-0.14, -0.13, 0.16]}>
          <dodecahedronGeometry args={[0.028, 0]} />
          <meshStandardMaterial color="#f0a820" roughness={0.9} />
        </mesh>
        <mesh position={[0.14, -0.13, 0.16]}>
          <dodecahedronGeometry args={[0.028, 0]} />
          <meshStandardMaterial color="#e05828" roughness={0.9} />
        </mesh>
        {/* Warm shrine micro glow */}
        <pointLight position={[0, -0.04, 0.36]} color="#ffa648" intensity={0.78} distance={2.2} decay={2} />
      </group>

      {/* Wall shelf & spice/tea jars beside the blue shrine */}
      <mesh position={[1.64, 1.28, -2.62]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.04, 0.26]} />
        <meshStandardMaterial map={textures.concrete} roughness={0.88} />
      </mesh>
      {[
        { x: 1.34, c: '#ede6d4', h: 0.22 },
        { x: 1.5, c: '#f2e8cc', h: 0.18 },
        { x: 1.66, c: '#d87a38', h: 0.21 },
        { x: 1.82, c: '#e8c456', h: 0.16 },
      ].map((j, i) => (
        <mesh key={i} position={[j.x, 1.3 + j.h / 2, -2.62]} castShadow>
          <cylinderGeometry args={[0.06, 0.056, j.h, 12]} />
          <meshStandardMaterial color={j.c} roughness={0.45} />
        </mesh>
      ))}

      {/* Twin LPG gas cylinders below shrine */}
      <LpgCylinder position={[0.88, 0, -2.42]} />
      <LpgCylinder position={[1.38, 0, -2.42]} />

      {/* Large black iron kadhai (wok) sitting on right burner */}
      <group position={[1.38, 0.72, -2.42]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.24, 20, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
          <meshStandardMaterial color="#1f1e1e" roughness={0.62} metalness={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Aluminum pot sitting on left burner */}
      <mesh position={[0.88, 0.74, -2.42]} castShadow>
        <cylinderGeometry args={[0.14, 0.125, 0.14, 18]} />
        <meshStandardMaterial color="#c8c9c4" roughness={0.32} metalness={0.85} />
      </mesh>

      {/* Yellow cooking oil drum ("OIL NO. 1") */}
      <mesh position={[1.04, 0.22, -1.98]} castShadow receiveShadow>
        <cylinderGeometry args={[0.145, 0.145, 0.42, 18]} />
        <meshStandardMaterial map={textures.oilDrum} roughness={0.58} />
      </mesh>

      {/* Weathered tin oil canister */}
      <mesh position={[1.42, 0.18, -1.98]} castShadow>
        <boxGeometry args={[0.22, 0.36, 0.22]} />
        <meshStandardMaterial color="#584336" roughness={0.84} metalness={0.42} />
      </mesh>

      {/* Dough preparation wooden table */}
      <group position={[1.56, 0, -1.28]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.02, 0.05, 0.72]} />
          <meshStandardMaterial map={textures.woodPlank} color="#82786a" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.68, 0.62]} />
          <meshStandardMaterial map={textures.woodPlank} roughness={0.9} />
        </mesh>
        {/* Large stainless steel mixing parat/bowl */}
        <mesh position={[-0.14, 0.84, 0.08]} castShadow>
          <cylinderGeometry args={[0.24, 0.16, 0.18, 22, 1, true]} />
          <meshStandardMaterial
            color="#d0d4d6"
            roughness={0.22}
            metalness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Dough ball inside mixing bowl */}
        <mesh position={[-0.14, 0.82, 0.08]} scale={[1.1, 0.6, 1.0]}>
          <sphereGeometry args={[0.095, 14, 12]} />
          <meshStandardMaterial color="#efe0c2" roughness={0.88} />
        </mesh>
        {/* Dark blue insulated thermos flask */}
        <group position={[0.14, 0.87, 0.2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.068, 0.068, 0.24, 16]} />
            <meshStandardMaterial color="#2f4264" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <cylinderGeometry args={[0.062, 0.066, 0.04, 16]} />
            <meshStandardMaterial color="#1f242c" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* Two white plastic buckets on concrete floor beside dough table */}
      <group position={[1.12, 0, -0.94]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.135, 0.44, 18]} />
          <meshStandardMaterial color="#e6e1d4" roughness={0.52} />
        </mesh>
        <mesh position={[0.02, 0.44, 0]}>
          <cylinderGeometry args={[0.168, 0.168, 0.028, 18]} />
          <meshStandardMaterial color="#ece8dc" roughness={0.48} />
        </mesh>
      </group>
      <group position={[1.38, 0, -0.78]}>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.155, 0.13, 0.4, 18]} />
          <meshStandardMaterial color="#e0dbd0" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.162, 0.162, 0.026, 18]} />
          <meshStandardMaterial color="#e8e4da" roughness={0.5} />
        </mesh>
      </group>

      {/* Blue vertical beverage chiller (far back right corner) */}
      <group position={[2.28, 0.88, -2.36]} rotation={[0, -0.18, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.72, 1.76, 0.64]} />
          <meshStandardMaterial color="#1b3e6b" roughness={0.44} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.325]}>
          <planeGeometry args={[0.68, 1.68]} />
          <meshStandardMaterial map={textures.chillerFront} roughness={0.28} metalness={0.2} />
        </mesh>
      </group>

      {/* Grey/orange horizontal chest freezer */}
      <group position={[2.32, 0.44, -1.28]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.88, 0.62]} />
          <meshStandardMaterial color="#d87a24" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[0.98, 0.06, 0.64]} />
          <meshStandardMaterial color="#a8a9a6" roughness={0.38} metalness={0.4} />
        </mesh>
      </group>

      {/* Wall-mounted oscillating electric fan strapped to bamboo pole */}
      <WallFan position={[0.76, 1.88, -0.78]} rotation={[0, -0.82, 0]} reducedMotion={reducedMotion} />

      {/* Hanging translucent supply bag strapped to bamboo pole (seen in IMG_20261204_084250!) */}
      <HangingSupplyBag position={[0.72, 1.48, -0.7]} reducedMotion={reducedMotion} />

      {/* =================================================================
          RIGHT BAY — Vibrant Orange Lower Snack Counter & Street Adda Bench
         ================================================================= */}
      <group position={[1.72, 0, -0.18]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.9, 0.56]} />
          <meshStandardMaterial color="#c85f24" roughness={0.62} />
        </mesh>
        {/* Top wooden work slab */}
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.74, 0.05, 0.62]} />
          <meshStandardMaterial map={textures.woodPlank} roughness={0.82} />
        </mesh>
        {/* Hanging warm Edison bulb in the right snack bay */}
        <mesh position={[0, 1.88, 0.24]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color="#fff8e0" emissive="#ffd88c" emissiveIntensity={2.8} />
        </mesh>
        <pointLight position={[0, 1.78, 0.26]} color="#ffd588" intensity={0.85} distance={2.8} decay={2} />
      </group>

      {/* Inside wooden customer bench along doorway corridor */}
      <WoodenBench position={[0.38, 0, -1.1]} length={1.48} width={0.34} textures={textures} />

      {/* Woven green rice/flour sack leaning against partition at doorway */}
      <group position={[0.56, 0, 0.2]} rotation={[0.12, -0.22, -0.14]}>
        <mesh position={[0, 0.28, 0]} scale={[1.1, 1, 0.72]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.56, 12]} />
          <meshStandardMaterial
            map={textures.tarpaulin}
            color="#3d7c36"
            roughness={0.95}
          />
        </mesh>
        {/* Tied sack mouth cuff */}
        <mesh position={[0, 0.58, 0]} scale={[0.95, 0.45, 0.65]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.1, 12]} />
          <meshStandardMaterial color="#2f6629" roughness={0.96} />
        </mesh>
      </group>

      {/* Outdoor weathered wooden bench extending toward the street (exact signature of IMG_20261204_084328!) */}
      <WoodenBench
        position={[1.18, 0, 1.24]}
        rotation={[0, -0.18, 0]}
        length={1.68}
        width={0.34}
        textures={textures}
      />

      {/* Folded morning newspaper resting on outdoor bench (homage to morning adda readers!) */}
      <group position={[1.12, 0.468, 0.92]} rotation={[0, 0.34, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.21, 0.014, 0.28]} />
          <meshStandardMaterial color="#dfd8c8" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.008, -0.04]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.17, 0.05]} />
          <meshStandardMaterial color="#8c3b32" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.008, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.17, 0.08]} />
          <meshStandardMaterial color="#58544e" roughness={0.9} />
        </mesh>
      </group>

      {/* Bright sky-blue plastic water jug sitting on outdoor wooden bench */}
      <group position={[1.24, 0.46, 1.46]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.088, 0.28, 18]} />
          <meshStandardMaterial color="#3ab0ec" roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.285, 0]} castShadow>
          <cylinderGeometry args={[0.098, 0.096, 0.032, 18]} />
          <meshStandardMaterial color="#2a8ec8" roughness={0.36} />
        </mesh>
        <mesh position={[0.105, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.068, 0.013, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#2ea0de" roughness={0.36} />
        </mesh>
      </group>

      {/* Dark blue soda crate filled with 20 green glass bottles on right foreground */}
      <BottleCrate position={[2.22, 0, 0.56]} rotation={[0, -0.1, 0]} textures={textures} />
    </group>
  );
};
