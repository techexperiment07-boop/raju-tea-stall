import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StallTextures } from './textures';
import type { RajuAction } from '../data/stallData';
import { BharCup } from './ChaiCounter';

interface RajuCharacterProps {
  textures: StallTextures;
  action: RajuAction;
  reducedMotion: boolean;
  onGreetClick: () => void;
}

// Articulated stylized 3D Raju matching IMG_20261204_084339 & IMG_20261204_084340
export const RajuCharacter: React.FC<RajuCharacterProps> = ({
  textures,
  action,
  reducedMotion,
  onGreetClick,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const pourStreamRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  // Smooth LatheGeometry kettle held when pouring chai
  const { miniKettleGeo, miniSpoutGeo } = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.088, 0),
      new THREE.Vector2(0.102, 0.036),
      new THREE.Vector2(0.095, 0.09),
      new THREE.Vector2(0.068, 0.13),
      new THREE.Vector2(0.048, 0.142),
      new THREE.Vector2(0, 0.142),
    ];
    const spout = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.06, 0),
      new THREE.Vector3(0.125, 0.08, 0),
      new THREE.Vector3(0.148, 0.128, 0),
    ]);
    return {
      miniKettleGeo: new THREE.LatheGeometry(pts, 20),
      miniSpoutGeo: new THREE.TubeGeometry(spout, 12, 0.016, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      miniKettleGeo.dispose();
      miniSpoutGeo.dispose();
    };
  }, [miniKettleGeo, miniSpoutGeo]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, dt * 6);

    // Subtle organic breathing & posture
    if (torsoRef.current) {
      const breath = reducedMotion ? 0 : Math.sin(t * 1.9) * 0.008;
      torsoRef.current.position.y = 1.06 + breath;
      const targetLeanX = action === 'stir' ? 0.12 : action === 'pour' ? 0.08 : 0.02;
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, targetLeanX, lerpSpeed);
      const targetTurnY = action === 'stir' ? 0.34 : action === 'pour' ? 0.12 : 0.05;
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(torsoRef.current.rotation.y, targetTurnY, lerpSpeed);
    }

    // Friendly head gaze & slight nod
    if (headRef.current) {
      const targetYaw =
        action === 'greet'
          ? Math.sin(t * 2.2) * 0.08
          : action === 'stir'
          ? 0.24
          : Math.sin(t * 0.6) * 0.09;
      const targetPitch =
        action === 'stir'
          ? 0.28
          : action === 'pour'
          ? 0.2
          : action === 'greet'
          ? -0.02 + Math.sin(t * 3) * 0.05
          : 0.08;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, lerpSpeed);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetPitch, lerpSpeed);
    }

    // Natural eye blinking every ~4 seconds
    if (leftEyeRef.current && rightEyeRef.current) {
      const blinkCycle = t % 4.3;
      const blink = !reducedMotion && blinkCycle > 4.14 ? 0.15 : 1;
      leftEyeRef.current.scale.y = blink;
      rightEyeRef.current.scale.y = blink;
    }

    // Arm animation state targets
    if (rightArmRef.current && rightForearmRef.current && leftArmRef.current && leftForearmRef.current) {
      let rShoulderX = -0.26;
      let rShoulderZ = -0.18;
      let rElbowX = -0.58;
      let lShoulderX = -0.18;
      let lShoulderZ = 0.2;
      let lElbowX = -0.45;

      if (action === 'greet') {
        rShoulderX = -1.25;
        rShoulderZ = -0.42 + (reducedMotion ? 0 : Math.sin(t * 5.2) * 0.24);
        rElbowX = -1.1;
        lShoulderX = -0.16;
        lElbowX = -0.35;
      } else if (action === 'stir') {
        rShoulderX = -0.78 + (reducedMotion ? 0 : Math.sin(t * 4.2) * 0.08);
        rShoulderZ = -0.12 + (reducedMotion ? 0 : Math.cos(t * 4.2) * 0.12);
        rElbowX = -0.68;
        lShoulderX = -0.35;
        lElbowX = -0.65;
      } else if (action === 'pour') {
        rShoulderX = -1.12;
        rShoulderZ = -0.26;
        rElbowX = -0.52 + (reducedMotion ? 0 : Math.sin(t * 1.8) * 0.08);
        lShoulderX = -0.68;
        lShoulderZ = 0.22;
        lElbowX = -0.78;
      } else {
        // Gentle idle swaying matching Raju standing behind counter holding a bhar cup
        rShoulderX = -0.32 + (reducedMotion ? 0 : Math.sin(t * 1.1) * 0.03);
        lShoulderX = -0.15 + (reducedMotion ? 0 : Math.sin(t * 0.9 + 1) * 0.025);
      }

      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rShoulderX, lerpSpeed);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rShoulderZ, lerpSpeed);
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(rightForearmRef.current.rotation.x, rElbowX, lerpSpeed);

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lShoulderX, lerpSpeed);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lShoulderZ, lerpSpeed);
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(leftForearmRef.current.rotation.x, lElbowX, lerpSpeed);
    }

    if (pourStreamRef.current && action === 'pour' && !reducedMotion) {
      const pulse = 1 + Math.sin(t * 16) * 0.09;
      pourStreamRef.current.scale.set(pulse, 1, pulse);
    }
  });

  const skinColor = '#b88360';
  const shortsColor = '#252e3d';

  return (
    <group
      ref={rootRef}
      name="raju-character"
      position={[-1.08, 0, -0.52]}
      rotation={[0, 0.12, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onGreetClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Legs (mostly behind concrete counter, visible from side & interior!) */}
      <group position={[-0.1, 0.42, 0]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <capsuleGeometry args={[0.078, 0.22, 8, 12]} />
          <meshStandardMaterial color={shortsColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.1, 0]} castShadow>
          <capsuleGeometry args={[0.056, 0.28, 8, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.68} />
        </mesh>
        {/* Simple sandal/slipper */}
        <mesh position={[0, -0.36, 0.04]} castShadow>
          <boxGeometry args={[0.1, 0.04, 0.22]} />
          <meshStandardMaterial color="#3c342e" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0.1, 0.42, 0]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <capsuleGeometry args={[0.078, 0.22, 8, 12]} />
          <meshStandardMaterial color={shortsColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.1, 0]} castShadow>
          <capsuleGeometry args={[0.056, 0.28, 8, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.68} />
        </mesh>
        <mesh position={[0, -0.36, 0.04]} castShadow>
          <boxGeometry args={[0.1, 0.04, 0.22]} />
          <meshStandardMaterial color="#3c342e" roughness={0.9} />
        </mesh>
      </group>

      {/* Pelvis / Dark Navy Athletic Shorts Waistband */}
      <mesh position={[0, 0.84, 0]} scale={[1.15, 0.85, 0.82]} castShadow>
        <cylinderGeometry args={[0.165, 0.175, 0.28, 16]} />
        <meshStandardMaterial color={shortsColor} roughness={0.84} />
      </mesh>

      {/* Upper Body Group (Torso + Head + Arms) */}
      <group ref={torsoRef} position={[0, 1.06, 0]}>
        {/* Red Athletic T-Shirt Torso with exact white vertical curved piping */}
        <mesh position={[0, 0.16, 0]} scale={[1.18, 1, 0.78]} castShadow receiveShadow>
          <cylinderGeometry args={[0.185, 0.168, 0.52, 24]} />
          <meshStandardMaterial map={textures.rajuShirt} roughness={0.78} />
        </mesh>
        {/* Rounded shoulder yoke */}
        <mesh position={[0, 0.4, 0]} scale={[1.28, 0.55, 0.8]} castShadow>
          <sphereGeometry args={[0.18, 20, 12]} />
          <meshStandardMaterial color="#d62e26" roughness={0.78} />
        </mesh>
        {/* Crew neck collar rib */}
        <mesh position={[0, 0.455, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.012, 8, 20]} />
          <meshStandardMaterial color="#b9241e" roughness={0.82} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.49, 0.01]} castShadow>
          <cylinderGeometry args={[0.058, 0.068, 0.12, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.66} />
        </mesh>

        {/* Expressive Head */}
        <group ref={headRef} position={[0, 0.62, 0.015]}>
          {/* Face / Skull */}
          <mesh scale={[0.92, 1.08, 0.96]} castShadow>
            <sphereGeometry args={[0.118, 24, 24]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.105, 0.0, -0.01]} scale={[0.45, 0.85, 0.6]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#ad7756" roughness={0.68} />
          </mesh>
          <mesh position={[0.105, 0.0, -0.01]} scale={[0.45, 0.85, 0.6]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#ad7756" roughness={0.68} />
          </mesh>

          {/* Short dark neatly combed hair */}
          <mesh position={[0, 0.048, -0.012]} scale={[0.96, 0.78, 1.02]} castShadow>
            <sphereGeometry args={[0.118, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color="#1f1a18" roughness={0.88} />
          </mesh>
          {/* Subtle front hair sweep */}
          <mesh position={[0.01, 0.095, 0.055]} rotation={[0.25, 0.12, 0]} scale={[1.1, 0.45, 0.7]}>
            <sphereGeometry args={[0.068, 14, 10]} />
            <meshStandardMaterial color="#211b18" roughness={0.86} />
          </mesh>

          {/* Eyebrows */}
          <mesh position={[-0.036, 0.03, 0.099]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.034, 0.008, 0.01]} />
            <meshStandardMaterial color="#231c18" roughness={0.9} />
          </mesh>
          <mesh position={[0.036, 0.03, 0.099]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.034, 0.008, 0.01]} />
            <meshStandardMaterial color="#231c18" roughness={0.9} />
          </mesh>

          {/* Expressive dark eyes */}
          <mesh ref={leftEyeRef} position={[-0.036, 0.008, 0.104]}>
            <sphereGeometry args={[0.012, 10, 10]} />
            <meshStandardMaterial color="#1c1512" roughness={0.18} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.036, 0.008, 0.104]}>
            <sphereGeometry args={[0.012, 10, 10]} />
            <meshStandardMaterial color="#1c1512" roughness={0.18} />
          </mesh>

          {/* Nose bridge */}
          <mesh position={[0, -0.012, 0.114]} rotation={[0.18, 0, 0]}>
            <coneGeometry args={[0.015, 0.044, 8]} />
            <meshStandardMaterial color="#ac7654" roughness={0.68} />
          </mesh>

          {/* Light authentic mustache */}
          <mesh position={[0, -0.038, 0.105]} scale={[1.35, 0.42, 0.55]}>
            <sphereGeometry args={[0.022, 10, 8]} />
            <meshStandardMaterial color="#2a221d" roughness={0.9} />
          </mesh>

          {/* Warm friendly smile */}
          <mesh position={[0, -0.056, 0.098]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.022, 0.005, 6, 14, Math.PI]} />
            <meshStandardMaterial color="#7d3b32" roughness={0.6} />
          </mesh>
        </group>

        {/* Right Arm (Viewer's left — holds bhar cup, greets, stirs, or lifts kettle to pour!) */}
        <group ref={rightArmRef} position={[-0.23, 0.36, 0]}>
          {/* Red short sleeve */}
          <mesh position={[-0.02, -0.08, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.11, 8, 12]} />
            <meshStandardMaterial color="#d62e26" roughness={0.78} />
          </mesh>
          {/* Upper arm skin */}
          <mesh position={[-0.03, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.12, 8, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.68} />
          </mesh>
          <group ref={rightForearmRef} position={[-0.03, -0.27, 0]}>
            <mesh position={[0, -0.12, 0]} castShadow>
              <capsuleGeometry args={[0.042, 0.19, 8, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.68} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.25, 0.01]} scale={[0.9, 1.05, 0.65]} castShadow>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.68} />
            </mesh>

            {/* Held prop: Bhar cup in idle */}
            {action === 'idle' && <BharCup position={[0, -0.26, 0.045]} scale={1.15} />}

            {/* Held prop: Lifted pouring kettle + streaming golden chai! */}
            {action === 'pour' && (
              <group position={[0.06, -0.2, 0.09]} rotation={[0.48, 0.2, -0.58]}>
                <mesh geometry={miniKettleGeo} castShadow>
                  <meshStandardMaterial color="#c9c2b2" roughness={0.34} metalness={0.82} />
                </mesh>
                <mesh geometry={miniSpoutGeo} castShadow>
                  <meshStandardMaterial color="#c9c2b2" roughness={0.34} metalness={0.82} />
                </mesh>
                {/* Live streaming chai arc */}
                <mesh
                  ref={pourStreamRef}
                  position={[0.24, -0.06, 0]}
                  rotation={[0, 0, 0.42]}
                >
                  <cylinderGeometry args={[0.008, 0.011, 0.42, 8]} />
                  <meshStandardMaterial
                    color="#d8a26a"
                    roughness={0.16}
                    metalness={0.08}
                    transparent
                    opacity={0.88}
                  />
                </mesh>
              </group>
            )}
          </group>
        </group>

        {/* Left Arm (Viewer's right) */}
        <group ref={leftArmRef} position={[0.23, 0.36, 0]}>
          <mesh position={[0.02, -0.08, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.11, 8, 12]} />
            <meshStandardMaterial color="#d62e26" roughness={0.78} />
          </mesh>
          <mesh position={[0.03, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.12, 8, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.68} />
          </mesh>
          <group ref={leftForearmRef} position={[0.03, -0.27, 0]}>
            <mesh position={[0, -0.12, 0]} castShadow>
              <capsuleGeometry args={[0.042, 0.19, 8, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.25, 0.01]} scale={[0.9, 1.05, 0.65]} castShadow>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.68} />
            </mesh>
            {/* Left hand holds receiving terracotta bhar cup while pouring! */}
            {action === 'pour' && (
              <group position={[0, -0.24, 0.06]}>
                <BharCup position={[0, 0, 0]} scale={1.25} />
                <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.038, 16]} />
                  <meshStandardMaterial color="#c98d56" roughness={0.18} metalness={0.08} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};

// Back-kitchen helper wearing red-and-white checkered Bengali gamchha (from IMG_20261204_082456!)
export const KitchenHelper: React.FC<{
  textures: StallTextures;
  reducedMotion: boolean;
}> = ({ textures, reducedMotion }) => {
  const rightHandRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (rightHandRef.current) {
      rightHandRef.current.position.y = 0.88 + Math.sin(t * 2.8) * 0.045;
      rightHandRef.current.position.z = 0.18 + Math.cos(t * 2.8) * 0.035;
    }
    if (headRef.current) {
      headRef.current.rotation.x = 0.34 + Math.sin(t * 1.1) * 0.03;
    }
  });

  const skin = '#9c6a4a';

  return (
    <group name="kitchen-helper" position={[1.48, 0, -1.78]}>
      {/* Torso seated behind dough table */}
      <mesh position={[0, 0.96, 0]} scale={[1.15, 1, 0.78]} castShadow>
        <cylinderGeometry args={[0.165, 0.155, 0.44, 16]} />
        <meshStandardMaterial color="#3c4032" roughness={0.88} />
      </mesh>
      {/* Head with checkered red-and-white gamchha turban */}
      <group ref={headRef} position={[0, 1.32, 0.06]} rotation={[0.34, 0, 0]}>
        <mesh scale={[0.92, 1.06, 0.96]} castShadow>
          <sphereGeometry args={[0.105, 16, 16]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
        {/* Checkered gamchha wrap */}
        <mesh position={[0, 0.055, -0.008]} scale={[1.06, 0.82, 1.08]} castShadow>
          <sphereGeometry args={[0.112, 16, 12]} />
          <meshStandardMaterial map={textures.gamchha} roughness={0.9} />
        </mesh>
        {/* Turban knot */}
        <mesh position={[0.02, 0.125, 0.06]} scale={[1.1, 0.6, 0.8]}>
          <dodecahedronGeometry args={[0.055, 0]} />
          <meshStandardMaterial map={textures.gamchha} roughness={0.9} />
        </mesh>
      </group>
      {/* Kneading hands over mixing bowl */}
      <mesh ref={rightHandRef} position={[-0.08, 0.88, 0.18]} castShadow>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      <mesh position={[0.1, 0.86, 0.24]} castShadow>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
    </group>
  );
};
