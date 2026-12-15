import { BackSide } from "three";
export function Sky() {
  return (
    <>
      <fog attach="fog" args={["#ffd7c5", 28, 145]} />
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
 float d=distance(ray,normalize(vec3(.172,.252,-1.)));
 vec3 c=mix(vec3(1.,.79,.65),vec3(.44,.64,.93),smoothstep(.03,.54,ray.y));
 c+=vec3(.32,.18,.045)*exp(-d*6.);
 gl_FragColor=vec4(mix(vec3(1.,1.,.87),c,smoothstep(.047,.05,d)),1.);
 }`}
        />
      </mesh>

      {Array.from({ length: 18 }, (_, i) => (
        <group key={i} rotation-y={i * 2.4}>
          <group position={[0, 12 + (i % 4) * 4, -103]}>
            {[-1, 0, 1].map((k) => (
              <mesh key={k} position-x={k * 6} scale={[8, k ? 3 : 5, 6]}>
                <icosahedronGeometry args={[1, 1]} />
                <meshBasicMaterial fog={false} color="#fff1ce" />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </>
  );
}
