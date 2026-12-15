import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BackSide, Color, Group, InstancedMesh, Object3D } from "three";
import { grove, random, height, lake, path } from "@/game/world/terrain";
import type { Run } from "@/game/world/movement";

type Item = [number, number, number, number, number, number, string];
function landscape() {
  const trunks: Item[] = [],
    crowns: Item[] = [],
    rocks: Item[] = [],
    grass: Item[] = [],
    clouds: Item[] = [],
    flowers: Item[] = [],
    mountains: Item[] = [];
  const rng = random(5577);
  for (const { x, z, size: s, tree, variant } of grove) {
    const y = height(x, z);
    if (!tree) {
      rocks.push([x, y + 0.26 * s, z, s, s * 0.89, s, "#a092aa"]);
      continue;
    }
    trunks.push([x, y + 1.55 * s, z, 0.34 * s, 4.4 * s, 0.34 * s, "#845556"]);
    const tint = ["#fe9a82", "#80bf96", "#a7cd76", "#64ae95", "#ffb398"][
      variant
    ];
    for (let j = 0; j < 4; j++)
      crowns.push([
        x + Math.cos(j * 2.1) * s * (j ? 1.22 : 0),
        y + (j ? 3.58 : 4.85) * s,
        z + Math.sin(j * 2.1) * s * 1.22,
        1.77 * s,
        1.55 * s,
        1.72 * s,
        tint,
      ]);
  }
  for (let i = 0; i < 62000; i++) {
    const x = rng() * 150 - 75,
      z = rng() * 150 - 75;
    if (
      path(x, z) < 1.9 ||
      lake(x, z) < 1.06 ||
      (x < 0 && x > -27 && Math.abs(z - 2 - Math.sin(x * 0.32) * 2) < 2)
    )
      continue;
    const y = height(x, z),
      s = 0.17 + rng() * 0.32;
    grass.push([
      x,
      y + s * 0.34,
      z,
      0.052,
      s,
      0.05,
      i % 3 ? "#a7dc79" : "#e5e989",
    ]);
    if (i % 8 === 0)
      flowers.push([
        x,
        y + s * 0.7,
        z,
        0.05,
        0.067,
        0.05,
        i % 5 ? "#fff9dd" : "#ffa876",
      ]);
  }
  for (let i = 0; i < 35; i++) {
    const a = i * 2.4,
      x = Math.sin(a) * 120,
      z = Math.cos(a) * 120,
      y = rng() * 19 + 18;
    mountains.push([x, 0, z, 35, 10 + rng() * 15, 26, "#b297ba"]);
    for (let j = -2; j <= 2; j++)
      clouds.push([
        x + j * 4,
        y + rng() * 3,
        z + j * 2,
        8,
        6 - Math.abs(j) * 1.7,
        6,
        "#fff1ce",
      ]);
  }
  return { trunks, crowns, rocks, grass, flowers, clouds, mountains };
}
type Kind = keyof ReturnType<typeof landscape>;
function Batch({
  items,
  kind,
  low,
  p,
  far = false,
}: {
  items: Item[];
  kind: Kind;
  low: boolean;
  p: Run;
  far?: boolean;
}) {
  const ref = useRef<InstancedMesh>(null!);
  const last = useRef({ x: Infinity, z: Infinity });
  const wind = useMemo(() => ({ value: 0 }), []);
  const blade = kind === "grass",
    sky = kind === "clouds" || kind === "mountains";
  const detailed = blade || kind === "crowns" || kind === "rocks";
  useFrame(() => {
    wind.value = p.time;
    const mesh = ref.current;
    if (Math.hypot(last.current.x - p.x, last.current.z - p.z) < 1.65) return;
    last.current = { x: p.x, z: p.z };
    const obj = new Object3D(),
      color = new Color();
    let n = 0;
    const near = (blade ? 13 : 32) * (low ? 0.7 : 1),
      limit = (blade || kind === "flowers" ? 31 : 104) * (low ? 0.76 : 1);
    for (let i = 0; i < items.length; i++) {
      const [x, y, z, w, h, l, tint] = items[i];
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (!sky && (d > limit ** 2 || (detailed && d > near ** 2 !== far)))
        continue;
      if (blade && i % (low ? (far ? 6 : 2) : far ? 3 : 1)) continue;
      obj.position.set(x, y, z);
      obj.rotation.y = i * 1.43;
      obj.scale.set(w, h, l);
      obj.updateMatrix();
      mesh.setMatrixAt(n, obj.matrix);
      mesh.setColorAt(n++, color.set(tint));
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, items.length]}
      frustumCulled={false}
    >
      {blade ? (
        <coneGeometry args={[1, 1, far ? 3 : 5]} />
      ) : kind === "trunks" ? (
        <cylinderGeometry args={[0.6, 1, 1, 6]} />
      ) : (
        <icosahedronGeometry args={[1, far || kind === "flowers" ? 0 : 1]} />
      )}
      {sky ? (
        <meshBasicMaterial fog={kind !== "clouds"} />
      ) : (
        <meshToonMaterial
          onBeforeCompile={(shader) => {
            if (!blade) return;
            shader.uniforms.wind = wind;
            shader.vertexShader =
              "uniform float wind;\n" +
              shader.vertexShader.replace(
                "#include <project_vertex>",
                `
 #include <project_vertex>
 vec3 sway=vec3(.13*sin(wind*2.+instanceMatrix[3].x*.7+instanceMatrix[3].z*.4),0.,0.);
 gl_Position=projectionMatrix*(mvPosition+viewMatrix*vec4(sway*(position.y+.5),0.));`,
              );
          }}
          customProgramCacheKey={() => kind}
        />
      )}
    </instancedMesh>
  );
}
export function Valley({ p, low }: { p: Run; low: boolean }) {
  const data = useMemo(landscape, []);
  return (
    <>
      <fog attach="fog" args={["#ffd7c5", 24, 115]} />
      <mesh renderOrder={-1} position-y={2}>
        <sphereGeometry args={[190, 48, 32]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          vertexShader={`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`}
          fragmentShader={`
 varying vec3 v;
 void main(){
 vec3 ray=normalize(v);
 float d=distance(ray,normalize(vec3(.25,.208,-1.)));
 vec3 c=mix(vec3(1.,.79,.65),vec3(.44,.64,.93),smoothstep(.03,.54,ray.y));
 c+=vec3(.32,.18,.045)*exp(-d*6.);
 gl_FragColor=vec4(mix(vec3(1.,1.,.87),c,smoothstep(.047,.05,d)),1.);
 }`}
        />
      </mesh>
      {(Object.keys(data) as Kind[]).flatMap((k) =>
        (["grass", "rocks", "crowns"].includes(k)
          ? [false, true]
          : [false]
        ).map((far) => (
          <Batch
            key={k + far + low}
            items={data[k]}
            kind={k}
            far={far}
            low={low}
            p={p}
          />
        )),
      )}
    </>
  );
}
export function Sails({ p }: { p: Run }) {
  const ref = useRef<Group>(null!);
  useFrame(() => (ref.current.rotation.z = p.time * 0.24 + 0.52));
  return (
    <group position={[0, 4.3, 3.25]} ref={ref}>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation-z={(i * Math.PI) / 2}>
          <mesh position-y={1.94}>
            <boxGeometry args={[0.16, 4, 0.16]} />
            <meshToonMaterial color="#844656" />
          </mesh>
          <mesh position={[0.43, 2.58, 0]}>
            <boxGeometry args={[0.74, 2.62, 0.08]} />
            <meshToonMaterial color="#ffefb3" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
