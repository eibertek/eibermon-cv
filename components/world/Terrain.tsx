import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as T from "three";
import { scenery } from "./scenery";
import { lots } from "@/game/world/terrain";
import type { Run } from "@/game/world/movement";
const types = ["modern", "tower", "stepped", "glass", "corporate", "modern"];
const tints = [
  "#ffb99b",
  "#ffb994",
  "#8bccd2",
  "#e9c1df",
  "#ffd58f",
  "#ffddbc",
];
function Building({ lot }: { lot: (typeof lots)[number] }) {
  const { x, z, job, h, width, dir } = lot;
  const { scene } = useGLTF("/models/building-" + types[job] + ".glb", false);
  const model = useMemo(() => {
    const copy = scene.clone(true);
    const bounds = new T.Box3().setFromObject(copy),
      size = bounds.getSize(new T.Vector3()),
      center = bounds.getCenter(new T.Vector3());
    copy.position.sub(new T.Vector3(center.x, bounds.min.y, center.z));
    copy.traverse((o) => {
      if (o instanceof T.Mesh) {
        const tint = (m: T.MeshStandardMaterial) => {
          const mat = m.clone();
          mat.color.set(tints[job]);
          mat.emissive?.set("#654150");
          return mat;
        };
        o.material = Array.isArray(o.material)
          ? o.material.map(tint)
          : tint(o.material);
      }
    });
    const group = new T.Group();
    group.add(copy);
    group.scale.set(width / size.x, h / size.y, 15 / size.z);
    return group;
  }, [scene, job, width, h]);
  useEffect(
    () => () =>
      model.traverse((o) => {
        if (o instanceof T.Mesh)
          [o.material].flat().forEach((m) => m.dispose());
      }),
    [model],
  );
  return (
    <primitive
      object={model}
      position={[x, 0, z]}
      rotation-y={dir === 1 ? 0 : Math.PI}
    />
  );
}
const unlit = new T.Color("#827c91"),
  lit = new T.Color("#ffdd86");
export function Terrain({ p, low }: { p: Run; low: boolean }) {
  const { g, windows, wind } = useMemo(() => scenery(low), [low]);
  useEffect(
    () => () =>
      g.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
        if (o instanceof T.InstancedMesh) o.dispose();
      }),
    [g],
  );
  useFrame(() => {
    wind.value = p.time;
    windows.color.lerpColors(
      unlit,
      lit,
      p.fixed ? 1 : T.MathUtils.smoothstep(p.time, 1, 18),
    );
  });
  return (
    <>
      <primitive object={g} />
      {lots
        .filter((l) => l.job >= 0)
        .map((l) => (
          <Building key={l.job} lot={l} />
        ))}
    </>
  );
}
