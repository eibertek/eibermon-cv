import { Discovery } from "./Discovery";
import { useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import { Group, Mesh, MeshBasicMaterial } from "three";
import type { Run } from "@/game/world/movement";
import { height, tower } from "@/game/world/terrain";
import { warning, dodge, nearby, interact } from "@/game/world/combat";
import { useJournal } from "@/game/world/store";
import { t } from "@/data/i18n";
export function Pulse({ p }: { p: Run }) {
  const ring = useRef<Mesh>(null!),
    roots = useRef<Group>(null!),
    lane = useRef<Mesh>(null!);
  const mat = useRef<MeshBasicMaterial>(null!);
  useFrame(() => {
    const f = p.fight,
      m = ring.current;
    const bind = f.tired >= 2;
    roots.current.visible = f.target === 1 && !bind;
    lane.current.visible = f.target === 2 && !bind;
    m.visible = f.target === 0 || bind;
    if (f.target < 0) return;
    const a = p.animals[f.target],
      dx = p.x - a.x,
      dz = p.z - a.z,
      d = Math.hypot(dx, dz);
    const close = 1 - Math.min(1, f.seconds / 1.65);
    if (m.visible) {
      m.position.set(a.x, height(a.x, a.z) + 0.21, a.z);
      m.scale.setScalar(
        bind ? 0.9 + 0.14 * Math.sin(p.time * 6) : 0.16 + close * d,
      );
      mat.current.color.set(
        bind ? "#fff590" : f.seconds < warning[0] ? "#ff805e" : "#69fff0",
      );
    }
    if (roots.current.visible) {
      const r = f.snare > 0 ? 0.51 : f.dodge > 0 ? 1.9 : 1.85 - close * 1.4;
      roots.current.position.set(p.x, height(p.x, p.z), p.z);
      roots.current.scale.set(r, f.snare > 0 ? 1.4 : 0.2 + close, r);
    }
    if (lane.current.visible) {
      lane.current.position.set(
        (p.x + a.x) / 2,
        height(a.x, a.z) + 0.03,
        (p.z + a.z) / 2,
      );
      lane.current.rotation.y = Math.atan2(dx, dz);
      lane.current.scale.set(0.4 + close, 0.03, d + 1);
    }
  });
  return (
    <>
      <mesh ref={ring} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.94, 1, 64]} />
        <meshBasicMaterial
          ref={mat}
          transparent
          opacity={0.83}
          depthTest={false}
        />
      </mesh>
      <group ref={roots}>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={i} rotation-y={(i * Math.PI) / 5}>
            <mesh position={[0, 0.43, 1]} rotation-x={-0.38}>
              <coneGeometry args={[0.14, 1.21, 5]} />
              <meshToonMaterial color={i % 2 ? "#88b955" : "#7c573e"} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh ref={lane}>
        <boxGeometry />
        <meshBasicMaterial transparent opacity={0.55} color="#ff555f" />
      </mesh>
    </>
  );
}
export function Actions({ p }: { p: Run }) {
  const [, refresh] = useState(0);
  useEffect(() => {
    const id = setInterval(() => refresh((n) => n + 1), 90);
    return () => clearInterval(id);
  }, []);
  const { locale, caught } = useJournal();
  const say = (es: string, en: string) => t({ es, en }, locale);
  const f = p.fight,
    battle = f.target >= 0,
    a = p.animals[battle ? f.target : nearby(p)],
    ready = f.tired >= 2;
  return (
    <>
      <Discovery p={p} />
      <header>
        <small>✦　{say("Plaza Jacarandá", "Jacaranda Square")}</small>
        <br />
        {caught.length} / 3　{say("Vínculos", "Bonds")}
        <div className="bearing">
          <span
            style={{
              display: "inline-block",
              transform:
                "rotate(" +
                (Math.atan2(tower.x - p.x, p.z - tower.z) - p.yaw) +
                "rad)",
            }}
          >
            ↑
          </span>{" "}
          {say("Torre", "Tower")} ·{" "}
          {Math.round(Math.hypot(tower.x - p.x, tower.z - p.z))} m
        </div>
      </header>
      <button
        className="lang"
        onClick={() =>
          useJournal.setState({ locale: locale === "es" ? "en" : "es" })
        }
      >
        {locale === "es" ? "EN" : "ES"}
      </button>
      <section data-phase={ready ? "bind" : battle ? "fight" : "free"}>
        {f.lost > 0 ? (
          <div>{say("Descansá y volvé a intentar", "Rest and try again")}</div>
        ) : a ? (
          <div>
            <b>{a.name}</b>　
            {battle
              ? "♥".repeat(3 - f.hits) + "　" + f.tired + "/2"
              : t(a.trait, locale)}
          </div>
        ) : null}
        {battle && !ready ? (
          <button
            onClick={() => {
              if (f.target === 0) p.jump = true;
              else dodge(p);
            }}
            disabled={f.rest > 0}
          >
            <span className="key-hint">
              {f.target === 0 ? say("Espacio", "Space") : "Q"} ·{" "}
            </span>
            {f.dodge > 0
              ? say("A salvo", "Safe")
              : f.seconds < warning[f.target]
                ? f.target === 0
                  ? say("¡Saltá!", "Jump!")
                  : say("¡Esquivá!", "Dodge!")
                : [
                    say("Onda", "Wave"),
                    say("Raíces", "Roots"),
                    say("Embestida", "Charge"),
                  ][f.target]}
            　{Math.max(0, f.seconds).toFixed(1)}s
          </button>
        ) : a ? (
          <button onClick={() => interact(p)}>
            <span className="key-hint">E · </span>
            {ready
              ? say("¡Resonar!", "Resonate!")
              : say("Desafiar", "Challenge")}
          </button>
        ) : null}
      </section>
      <aside>
        {say(
          "WASD mover · Mayús correr · Espacio saltar · Arrastrá para girar",
          "WASD move · Shift run · Space jump · Drag to look",
        )}
      </aside>
    </>
  );
}

// Lúmiri reveals a trail to the next unbound spirit, then to the city.
export function Guide({ p }: { p: Run }) {
  const caught = useJournal((s) => s.caught);
  const refs = useRef<Mesh[]>([]);
  useFrame(() => {
    if (!caught.includes(0)) return;
    const next = p.animals.findIndex((_, i) => !caught.includes(i));
    const a =
      next === 2 && p.y < 7.5
        ? { x: p.x < 31 ? 31 : 49, z: 0 }
        : (p.animals[next] ?? {
            x: -10,
            z: -33,
          });
    const d = Math.hypot(a.x - p.x, a.z - p.z);
    refs.current.forEach((m, i) => {
      const t = (i + 1 + (p.time % 1)) / Math.max(1, d);
      m.visible = t < 1 && p.fight.target < 0;
      const x = p.x + (a.x - p.x) * t,
        z = p.z + (a.z - p.z) * t;
      m.position.set(x, height(x, z) + 0.4, z);
    });
  });
  if (!caught.includes(0)) return null;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) refs.current[i] = m;
          }}
        >
          <octahedronGeometry args={[0.113]} />
          <meshBasicMaterial color="#ffffa3" />
        </mesh>
      ))}
    </>
  );
}
