import { Discovery } from "./Discovery";
import { useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import { Mesh, MeshBasicMaterial } from "three";
import type { Run } from "@/game/world/movement";
import { height, tower } from "@/game/world/terrain";
import { dodge, nearby, interact } from "@/game/world/combat";
import { useJournal } from "@/game/world/store";
import { t } from "@/data/i18n";
export function Pulse({ p }: { p: Run }) {
  const ring = useRef<Mesh>(null!),
    mat = useRef<MeshBasicMaterial>(null!);
  useFrame(() => {
    const f = p.fight,
      m = ring.current;
    m.visible = f.target >= 0;
    if (!m.visible) return;
    const bind = f.tired >= 2,
      a = bind ? p.animals[f.target] : f;
    m.position.set(a.x, height(a.x, a.z) + 0.21, a.z);
    m.scale.setScalar(
      bind
        ? 0.9 + 0.14 * Math.sin(p.time * 6)
        : 0.25 + Math.min(1.2, f.seconds * 0.88),
    );
    mat.current.color.set(
      bind ? "#fff590" : f.dodge > 0 ? "#54ffde" : "#ff475a",
    );
  });
  return (
    <mesh ref={ring} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.91, 1, 64]} />
      <meshBasicMaterial
        ref={mat}
        transparent
        opacity={0.87}
        depthTest={false}
      />
    </mesh>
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
          <button onClick={() => dodge(p)} disabled={f.rest > 0}>
            Q ·{" "}
            {f.dodge > 0
              ? say("A salvo", "Safe")
              : f.seconds < 0.73
                ? say("¡Esquivá!", "Dodge!")
                : say("Esquivar", "Dodge")}
            　{Math.max(0, f.seconds).toFixed(1)}s
          </button>
        ) : a ? (
          <button onClick={() => interact(p)}>
            E ·{" "}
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
    const a = p.animals.find((_, i) => !caught.includes(i)) ?? {
      x: -10,
      z: -33,
    };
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
