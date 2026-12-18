"use client";
import { Stick } from "./Stick";
import { input } from "../game/input";
import { useGame } from "../game/store";

export default function Joystick() {
  const started = useGame((s) => s.started);
  const blocked = useGame((s) => Boolean(s.dialogId) || s.classicOpen);

  return started && !blocked ? <Stick input={input} /> : null;
}
