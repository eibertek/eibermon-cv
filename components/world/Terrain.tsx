import { Sails } from "./Valley";
import type { Run } from "@/game/world/movement";
import { Color, Float32BufferAttribute, PlaneGeometry } from "three";
import { height, path, houses, mill, grove } from "@/game/world/terrain";
import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
export function Terrain({ p }: { p: Run }) {
  const water = useMemo(() => ({ clock: { value: 0 } }), []);
  useFrame(() => {
    water.clock.value = p.time;
  });
  const land = useMemo(() => {
    const g = new PlaneGeometry(150, 150, 200, 200).rotateX(-Math.PI / 2);
    const shade = [
      ...grove.map(({ x, z, size, tree }) => [x, z, (tree ? 3 : 1) * size]),
      ...houses.map(([x, z]) => [x, z, 4.2]),
    ];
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
      for (const [a, b, r] of shade) {
        const dx = x - a + r * 0.42;
        if (Math.abs(dx) > r) continue;
        const d = dx * dx + (z - b - r * 0.5) ** 2;
        if (d < r * r)
          c.lerp(
            new Color("#655c99"),
            0.38 * Math.min(1, 3 * (1 - d / (r * r))),
          );
      }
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
        <shaderMaterial
          uniforms={water}
          vertexShader={`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`uniform float clock; varying vec2 v;void main(){float a=sin(v.y*195.+sin(v.x*21.+clock*.8)*2.)+sin(v.x*54.+v.y*38.+clock);
 vec3 col=mix(vec3(.27,.72,.76),vec3(.61,.88,.82),length(v));gl_FragColor=vec4(mix(col,vec3(1.,.95,.78),smoothstep(1.77,1.95,a)),1.);}`}
        />
      </mesh>
      {[...houses, mill].map(([x, z], i) => (
        <group
          key={x}
          position={[x, height(x, z), z]}
          scale={i === houses.length ? 1.55 : 1}
        >
          {i === houses.length ? <Sails p={p} /> : null}
          <mesh position={[1.43, 4.9, -0.64]}>
            <boxGeometry args={[0.69, 2.32, 0.69]} />
            <meshToonMaterial color="#985760" />
          </mesh>
          <mesh position={[0, 3.69, 0]}>
            <cylinderGeometry args={[3.41, 3.4, 0.21, 8]} />
            <meshToonMaterial color="#964c52" />
          </mesh>
          <mesh position={[0, 2.5, 2.9]} rotation-x={0.22}>
            <boxGeometry args={[2.03, 0.16, 1.1]} />
            <meshToonMaterial color="#ac604c" />
          </mesh>
          <mesh position={[0.42, 0.98, 3.04]}>
            <sphereGeometry args={[0.09]} />
            <meshBasicMaterial color="#ffe085" />
          </mesh>
          <mesh position={[0, 0.96, 2.84]}>
            <boxGeometry args={[1.35, 2.48, 0.24]} />
            <meshToonMaterial color="#824959" />
          </mesh>
          {[1, -1].map((a) => (
            <group key={a} rotation-y={(a * Math.PI) / 4}>
              <mesh position={[0, 1.72, 2.84]}>
                <boxGeometry args={[1.2, 1.38, 0.17]} />
                <meshToonMaterial color="#804953" />
              </mesh>
              <mesh position={[0, 1.72, 2.95]}>
                <boxGeometry args={[0.94, 1.1, 0.12]} />
                <meshBasicMaterial color="#ffd883" />
              </mesh>
            </group>
          ))}
          <mesh position-y={1.3}>
            <cylinderGeometry args={[2.7, 3, 5, 8]} />
            <meshToonMaterial color="#ffe3bc" />
          </mesh>
          <mesh position-y={5}>
            <coneGeometry args={[3.6, 3, 8]} />
            <meshToonMaterial
              color={["#ed7561", "#da9172", "#78ac9d"][i % 3]}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}
