import { Color, Float32BufferAttribute, PlaneGeometry } from "three";
import { height, path, houses, mill } from "@/game/world/terrain";
import { useMemo } from "react";
export function Terrain() {
  const land = useMemo(() => {
    const g = new PlaneGeometry(150, 150, 200, 200).rotateX(-Math.PI / 2);
    const v = g.attributes.position,
      colors: number[] = [];
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        z = v.getZ(i),
        y = height(x, z);
      v.setY(i, y);
      const trail = Math.min(
        path(x, z),
        Math.abs(z - 2 - Math.sin(x * 0.32) * 2) + (x > 0 || x < -27 ? 20 : 0),
      );
      const c = new Color("#abd886")
        .lerp(
          new Color("#70b894"),
          0.5 + 0.5 * Math.sin(x * 0.25 + Math.cos(z * 0.39)),
        )
        .lerp(new Color("#ffdbab"), Math.min(1, Math.max(0, 2.1 - trail)));
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <>
      <mesh geometry={land}>
        <meshToonMaterial vertexColors />
      </mesh>
      <mesh
        position={[22, 0.48, 4]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[16, 15, 1]}
      >
        <circleGeometry args={[1.1, 64]} />
        <meshBasicMaterial color="#78cbce" />
      </mesh>
      {[...houses, mill].map(([x, z], i) => (
        <group
          key={x}
          position={[x, height(x, z), z]}
          scale={i === houses.length ? 1.55 : 1}
        >
          <mesh position-y={1.3}>
            <cylinderGeometry args={[2.7, 3, 5, 8]} />
            <meshToonMaterial color="#ffe3bc" />
          </mesh>
          <mesh position-y={5}>
            <coneGeometry args={[3.6, 3, 8]} />
            <meshToonMaterial color="#ec806e" />
          </mesh>
        </group>
      ))}
    </>
  );
}
