import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { ModelBoundary } from "../three/Asset";
import { Box3, Group, Vector3 } from "three";
import type { Run } from "@/game/world/movement";
import { height } from "@/game/world/terrain";

const models = ["world-lumiri", "world-brumel", "world-vertalo"];

function CreatureModel({ i }: { i: number }) {
  const { scene } = useGLTF("/models/" + models[i] + ".glb", false);
  const model = useMemo(() => {
    const copy = scene.clone();
    const bounds = new Box3().setFromObject(copy);
    copy.position.sub(bounds.getCenter(new Vector3()));
    const group = new Group();
    group.add(copy);
    group.scale.setScalar((i === 0 ? 1.45 : 1.22) / (bounds.max.y - bounds.min.y));
    return group;
  }, [scene, i]);
  return (
    <group>
      <primitive object={model} />
      {/* Vértalo's crystal cavity needs a readable expression at mobile scale. */}
      {i === 2 && [-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.078, 0.035, 0.18]}
          rotation-z={side * 0.32} scale={[0.052, 0.021, 0.022]}>
          <sphereGeometry args={[1, 10, 6]} />
          <meshBasicMaterial color="#fffaca" />
        </mesh>
      ))}
    </group>
  );
}

export function Creature({ p, i }: { p: Run; i: number }) {
  const ref = useRef<Group>(null!),
    a = p.animals[i];
  useFrame(() => {
    const bob = Math.sin(p.time * (a.awake ? 5 : 2) + i);
    const rush =
      p.fight.target === 2 && i === 2 && p.fight.tired < 2
        ? Math.max(0, 1 - p.fight.seconds / 0.55) ** 2 * 0.23
        : 0;
    ref.current.visible = p.fight.target < 0 || p.fight.target === i;
    ref.current.position.set(
      a.x + (p.x - a.x) * rush,
      height(a.x, a.z) +
        (i === 0 ? 0.92 : 0.61) +
        bob * (i === 0 ? 0.13 : 0.045),
      a.z + (p.z - a.z) * rush,
    );
    ref.current.rotation.set(a.awake ? -0.12 : 0, a.angle, bob * 0.1);
  });
  const fallback = <CreatureShape i={i} color={a.color} />;
  return (
    <group ref={ref}>
      <ModelBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <CreatureModel i={i} />
        </Suspense>
      </ModelBoundary>
    </group>
  );
}

function CreatureShape({ i, color }: { i: number; color: string }) {
  return (
    <group>
      <mesh scale={[0.53, i === 1 ? 0.39 : 0.64, 0.46]}>
        <icosahedronGeometry args={[1, i === 2 ? 0 : 2]} />
        <meshToonMaterial color={color} />
      </mesh>
      <mesh position={[0, 0, 0.34]} scale={[0.415, 0.282, 0.205]}>
        <sphereGeometry args={[1, 14, 9]} />
        <meshToonMaterial color="#26334b" />
      </mesh>
      {[-1, 1].map((k) => (
        <group key={k}>
          <mesh
            position={[k * 0.158, 0.03, 0.532]}
            scale={[0.054, 0.092, 0.04]}
          >
            <sphereGeometry args={[1, 10, 6]} />
            <meshBasicMaterial color="#fffaca" />
          </mesh>
          {i === 0 ? (
            <group rotation-z={k * 0.74}>
              <mesh position-y={0.71} scale={[0.12, 0.42, 0.16]}>
                <octahedronGeometry />
                <meshToonMaterial color="#ffd27e" />
              </mesh>
              <mesh position-y={-0.85}>
                <sphereGeometry args={[0.087]} />
                <meshBasicMaterial color="#ffe88a" />
              </mesh>
            </group>
          ) : i === 1 ? (
            <group>
              <mesh position={[k * 0.28, -0.34, 0]}>
                <cylinderGeometry args={[0.11, 0.06, 0.55, 6]} />
                <meshToonMaterial color="#844737" />
              </mesh>
              <mesh
                position-y={0.29}
                position-x={k * 0.24}
                scale={[0.49, 0.25, 0.57]}
              >
                <dodecahedronGeometry />
                <meshToonMaterial color="#acc958" />
              </mesh>
            </group>
          ) : (
            <mesh
              position={[k * 0.52, 0.16, 0]}
              rotation-z={-k * 0.42}
              scale={[0.24, 0.73, 0.34]}
            >
              <octahedronGeometry />
              <meshToonMaterial color="#ea8c76" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}
