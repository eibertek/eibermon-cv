import { Discovery } from "./Discovery";
import { useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import { Group, Mesh, MeshBasicMaterial } from "three";
import type { Run } from "@/game/world/movement";
import { height, tower } from "@/game/world/terrain";
import { catchCreature, dodge, nearby, interact } from "@/game/world/combat";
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
        bind ? "#fff590" : f.seconds < f.window ? "#ff805e" : "#69fff0",
      );
    }
    if (roots.current.visible) {
      const r = f.snare > 0 ? 0.51 : f.queued && f.seconds <= f.window ? 1.9 : 1.85 - close * 1.4;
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
    const id = setInterval(() => refresh((n) => n + 1), 40);
    return () => clearInterval(id);
  }, []);
  const { locale, caught } = useJournal();
  const say = (es: string, en: string) => t({ es, en }, locale);
  const f = p.fight,
    battle = f.target >= 0,
    a = p.animals[battle ? f.target : nearby(p)],
    ready = f.tired >= 2;
  const active = ready || f.seconds <= f.window;
  const progress = f.seconds / (ready ? 5 : f.window);
  const feedback = f.feedback === "good" ? say("¡Bien!", "Nice!")
    : f.feedback === "early" ? say("Muy temprano", "Too early")
    : say("Muy tarde", "Too late");
  function press(action: () => void) {
    return {
      onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
        if (e.button !== 0 || p.fight !== f) return;
        e.preventDefault();
        action();
        refresh(n => n + 1);
      },
      onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
        if (e.key === "Enter" && !e.repeat && p.fight === f) action();
      },
    };
  }
  if (battle) return (
    <section className="combat" data-phase={ready ? "bind" : "fight"}>
      <div className="goal">
        <small>{a.name}　{f.tutorial ? say("Tutorial", "Tutorial") : "♥".repeat(3 - f.hits)}</small>
        <strong>{ready ? say("¡Atrapala!", "Catch it!") : say("Esquivá ", "Dodge ") + f.tired + "/2"}</strong>
      </div>
      <output aria-live="polite">
        {f.feedbackTime > 0 ? feedback : f.queued ? say("Esquiva lista", "Dodge ready")
          : f.tutorial ? (active ? say("Pausa · Tocá el botón iluminado", "Paused · Tap the glowing button")
          : say("Esperá a que brille", "Wait for the glow")) : ""}
      </output>
      <button className="skip" {...press(() => catchCreature(p))}>
        {say("Atrapar sin pelear", "Catch without fighting")}
      </button>
      <button className="timing" data-active={active && !f.queued}
        {...press(() => ready ? interact(p) : dodge(p))}>
        {active && !f.queued && <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="47" pathLength="1" strokeDasharray="1"
            strokeDashoffset={1 - progress} />
        </svg>}
        <span className="key-hint">{ready ? "E" : "Q"}<br /></span>
        {ready ? say("Atrapar", "Catch") : f.queued ? "✓" : say("Esquivar", "Dodge")}
      </button>
    </section>
  );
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
      <section data-phase="free">
        {f.lost > 0 && <div>{f.feedbackTime > 0 ? feedback : say("Volvé a intentar", "Try again")}</div>}
        {a && <>
          <div><b>{a.name}</b> · {t(a.trait, locale)}</div>
          <button {...press(() => interact(p))}>
            <span className="key-hint">E · </span>{say("Desafiar", "Challenge")}
          </button>
          <button className="skip" {...press(() => catchCreature(p))}>
            {say("Atrapar sin pelear", "Catch without fighting")}
          </button>
        </>}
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
