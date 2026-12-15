import { Actions, Pulse, Guide } from "./Encounter";
import { tickFight, dodge, interact } from "@/game/world/combat";
import { useJournal } from "@/game/world/store";
import { Creature } from "./Creature";
import { roam } from "@/game/world/creatures";
import { Valley } from "./Valley";
import { Terrain } from "./Terrain";
import { boom, height } from "@/game/world/terrain";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Group } from "three";
import { Asset } from "../three/Asset";
import { Stick } from "../Stick";
import { createRun, move, Run } from "@/game/world/movement";
import "./world.css";

function Controller({ p }: { p: Run }) {
  const actor = useRef<Group>(null!);
  const [walking, walk] = useState(false);
  useFrame(({ camera, gl }, delta) => {
    const dt = p.fixed ? 0 : Math.min(0.18, delta);
    // Bound each physics step even when a mobile frame stalls.
    const steps = Math.max(1, Math.ceil(dt * 50));
    for (let i = 0; i < steps; i++) {
      move(p, dt / steps);
      roam(p, dt / steps);
      tickFight(p, dt / steps);
    }
    if (useJournal.getState().caught !== p.caught)
      useJournal.setState({ caught: p.caught });
    if (walking !== p.moving) walk(p.moving);
    actor.current.position.set(p.x, p.y, p.z);
    actor.current.rotation.y = p.heading;
    p.distance = Math.min(
      p.distance + dt * 6,
      boom(p.x, p.y, p.z, p.yaw, p.pitch),
    );
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw),
      d = p.distance * Math.cos(p.pitch);
    camera.position.set(
      p.x - s * d + 0.42 * c,
      p.y + 1.24 + p.distance * Math.sin(p.pitch),
      p.z + c * d + 0.42 * s,
    );
    camera.rotation.set(-p.pitch, -p.yaw, 0, "YXZ");
    if (
      location.search.includes("test") &&
      (gl.domElement.dataset.pose ||
        actor.current.getObjectByProperty("isSkinnedMesh", true))
    )
      gl.domElement.dataset.pose = [p.x, p.y, p.z, p.yaw]
        .map((n) => n.toFixed(2))
        .join(",");
  });
  return (
    <group ref={actor}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.042}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#462541" transparent opacity={0.26} />
      </mesh>
      <Asset id="player-female" playing={walking} />
    </group>
  );
}
export default function World() {
  const [low, setLow] = useState(() => matchMedia("(pointer:coarse)").matches);
  const [p] = useState(() => {
    const run = createRun();
    run.caught = useJournal.getState().caught;
    const params = new URLSearchParams(location.search);
    const scene = params.has("test") ? params.get("scene") : null;
    if (scene === "meadow" || scene === "village") {
      run.fixed = true;
      if (scene === "village") {
        run.x = -12;
        run.z = 2.8;
        run.y = height(run.x, run.z);
      } else {
        run.animals[0].x = 1.27;
        run.animals[0].z = 23.7;
      }
    }
    return run;
  });
  const drag = useRef<number | null>(null);
  const prev = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      p.keys.add(e.code);
      if (!e.repeat && e.code === "KeyE") interact(p);
      if (!e.repeat && e.code === "KeyQ") dodge(p);
      if (e.code === "Space" && !e.repeat) {
        p.jump = true;
        e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => p.keys.delete(e.code);
    const clear = () => {
      p.keys.clear();
      p.joyX = p.joyY = 0;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [p]);
  return (
    <main className="valley">
      <div
        style={{ position: "absolute", inset: 0 }}
        onPointerDown={(e) => {
          if (drag.current === null) {
            drag.current = e.pointerId;
            prev.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onLostPointerCapture={(e) => {
          if (e.pointerId === drag.current) drag.current = null;
        }}
        onPointerMove={(e) => {
          if (e.pointerId === drag.current) {
            p.yaw += (e.clientX - prev.current.x) * 0.006;
            p.pitch = Math.max(
              -0.24,
              Math.min(1.1, p.pitch + (e.clientY - prev.current.y) * 0.005),
            );
            prev.current = { x: e.clientX, y: e.clientY };
          }
        }}
      >
        <Canvas
          camera={{ fov: 55, near: 0.06, far: 240 }}
          dpr={low ? 1 : [1, 1.6]}
        >
          <color attach="background" args={["#ffdbbe"]} />
          <hemisphereLight args={["#fff3ea", "#e1beff", 1.63]} />
          <directionalLight
            position={[8, 6, -4]}
            color="#ffe3b6"
            intensity={2.35}
          />
          <Controller p={p} />
          <Terrain p={p} />
          <Pulse p={p} />
          <Guide p={p} />
          {p.animals.map((a, i) => (
            <Creature key={a.name} i={i} p={p} />
          ))}
          <Valley p={p} low={low} />
        </Canvas>
      </div>
      <Stick input={p} />
      <Actions p={p} />
      <button
        style={{ position: "absolute", right: 14, top: 14 }}
        onClick={() => setLow(!low)}
      >
        ◈ {low ? "Eco" : "HD"}
      </button>
      <button className="jump touch-only" onPointerDown={() => (p.jump = true)}>
        ↑
      </button>
    </main>
  );
}
