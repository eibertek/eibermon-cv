import { useEffect, useRef, useState } from "react";
import type { Run } from "@/game/world/movement";
import { useJournal } from "@/game/world/store";

function startAmbience(p: Run) {
  const ctx = new AudioContext();
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  function band(hz: number) {
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = hz;
    filter.Q.value = 0.75;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(ctx.destination);
    return gain.gain;
  }
  const water = band(2400);
  const street = band(175);
  source.start();
  function mix() {
    const t = ctx.currentTime;
    const plaza = 1 / (1 + (p.x * p.x + p.z * p.z) / 65);
    let passing = 0;
    for (const car of p.cars) {
      const along = (car.horizontal ? p.x : p.z) - car.position * car.direction;
      const across = (car.horizontal ? p.z : p.x) - car.lane;
      passing += (0.12 + car.speed / 7) / (1 + (along * along + across * across) / 38);
    }
    water.setTargetAtTime(plaza * (0.1 + 0.014 * Math.sin(t * 2)), t, 0.25);
    street.setTargetAtTime(0.026 + 0.21 * Math.min(1, passing), t, 0.25);
  }
  mix();
  const timer = window.setInterval(mix, 180);
  const visibility = () => {
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  };
  document.addEventListener("visibilitychange", visibility);
  return {
    ready: ctx.resume(),
    close() {
      document.removeEventListener("visibilitychange", visibility);
      window.clearInterval(timer);
      void ctx.close();
    },
  };
}

export function Ambience({ p }: { p: Run }) {
  const locale = useJournal((s) => s.locale);
  const audio = useRef<ReturnType<typeof startAmbience> | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => audio.current?.close(), []);
  const label = locale === "es" ? "Sonido ambiental" : "Ambient sound";
  async function toggle() {
    if (audio.current) {
      audio.current.close();
      audio.current = null;
      setPlaying(false);
      return;
    }
    const next = startAmbience(p);
    audio.current = next;
    try {
      await next.ready;
      if (audio.current === next) setPlaying(true);
    } catch {
      if (audio.current === next) {
        next.close();
        audio.current = null;
      }
    }
  }
  if (!window.AudioContext) return null;
  return (
    <button className="ambience" title={label} aria-label={label}
      aria-pressed={playing} onClick={toggle}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3Z" />
        <path d={playing ? "M16 8q3 4 0 8M19 5q5 7 0 14" : "M16 10l5 5m0-5-5 5"} />
      </svg>
    </button>
  );
}
