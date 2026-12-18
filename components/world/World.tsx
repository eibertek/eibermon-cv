import { Ambience } from "./Ambience";
import { StreetLife } from "./StreetLife";
import { Actions, Pulse, Guide } from "./Encounter";
import { tickFight, dodge, interact } from "@/game/world/combat";
import { useJournal } from "@/game/world/store";
import { Creature } from "./Creature";
import { roam } from "@/game/world/creatures";
import { Sky } from "./Sky";
import { Terrain } from "./Terrain";
import { cityJordan } from "@/assets/manifest";
import { hasModel } from "@/assets/available";
import { boom, height, cameraPoint, host } from "@/game/world/terrain";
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
    for (let i = 0; i < steps && !p.fixed; i++) {
      move(p, dt / steps);
      roam(p, dt / steps);
      tickFight(p, dt / steps);
    }
    if (useJournal.getState().caught !== p.caught)
      useJournal.setState({ caught: p.caught });
    if (walking !== p.moving) walk(p.moving);
    if (
      !actor.current.userData.staticShadow &&
      actor.current.getObjectByProperty("isSkinnedMesh", true)
    ) {
      actor.current.traverse((o) => (o.castShadow = false));
      actor.current.userData.staticShadow = true;
    }
    actor.current.position.set(p.x, p.y, p.z);
    actor.current.rotation.y = p.heading;
    p.distance = Math.min(
      p.distance + dt * 6,
      boom(p.x, p.y, p.z, p.yaw, p.pitch),
    );
    const view = cameraPoint(p.x, p.y, p.z, p.yaw, p.pitch, p.distance);
    actor.current.visible = p.distance > 0.86;
    camera.position.set(view.x, view.y, view.z);
    camera.rotation.set(-p.pitch, -p.yaw, 0, "YXZ");
    const target = p.animals[p.fight.target];
    if (target) {
      actor.current.visible = false;
      const y = height(target.x, target.z);
      const angle = Math.atan2(p.x - target.x, p.z - target.z);
      camera.position.set(target.x + 3.4 * Math.sin(angle), y + 1.6,
        target.z + 3.4 * Math.cos(angle));
      camera.lookAt(target.x, y + 0.74, target.z);
    }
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
    if (
      scene === "plaza" ||
      scene === "street" ||
      scene === "office" ||
      scene === "alley" ||
      scene === "roof"
    ) {
      run.fixed = true;
      const [x, z, yaw] = {
        plaza: [0, 12, 0],
        street: [-20.35, -10.5, -0.48],
        office: [-43, -32.4, 0],
        alley: [-48, 0.82, -Math.PI / 2],
        roof: [41.7, -6, 0],
      }[scene];
      Object.assign(run, {
        x,
        z,
        yaw,
        y: height(x, z),
        heading: Math.PI - yaw,
        time: 0,
      });
      run.animals[0].angle = -0.31;
      run.animals[1].angle = Math.PI / 2;
    }
    if (scene === "brumel") {
      Object.assign(run, { x: -48, z: 0, y: height(-48, 0), yaw: -Math.PI / 2 });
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
        if (p.fight.target >= 0) dodge(p);
        else p.jump = true;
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
          shadows
          camera={{ fov: 62, near: 0.06, far: 240 }}
          dpr={low ? 1 : [1, 1.6]}
        >
          <color attach="background" args={["#ffdbbe"]} />
          <hemisphereLight args={["#fff3ea", "#e1beff", 1.52]} />
          <directionalLight
            castShadow={!low}
            shadow-mapSize={[1024, 1024]}
            shadow-autoUpdate={false}
            shadow-needsUpdate={true}
            key={String(low)}
            shadow-camera-left={-25}
            shadow-camera-right={25}
            shadow-camera-top={25}
            shadow-camera-bottom={-25}
            shadow-camera-far={100}
            shadow-normalBias={0.025}
            shadow-bias={-0.0002}
            position={[32, 24, -16]}
            color="#ffe3b6"
            intensity={2.35}
          />
          <Controller p={p} />
          <Terrain p={p} low={low} />
          <StreetLife p={p} low={low} />
          {host && (
            <group position={[host.x, 0, host.z]} rotation-y={-0.62}>
              <mesh rotation-x={-Math.PI / 2} position-y={0.015}>
                <circleGeometry args={[0.45, 24]} />
                <meshBasicMaterial transparent opacity={0.24} color="#572d50" />
              </mesh>
              <Asset
                id={hasModel(cityJordan.file) ? cityJordan.id : `npc-${host.job.id}`}
                playing={false}
              />
            </group>
          )}
          <Pulse p={p} />
          <Guide p={p} />
          {p.animals.map((a, i) => (
            <Creature key={a.name} i={i} p={p} />
          ))}
          <Sky />
        </Canvas>
      </div>
      <Stick input={p} />
      <Actions p={p} />
      <Ambience p={p} />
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
