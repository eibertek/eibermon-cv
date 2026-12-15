import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Run } from "@/game/world/movement";
import { light, signals, walker } from "@/game/world/traffic";

const paints = ["#f8ab79", "#46b6b6", "#bd95cd", "#ee766b", "#f4c659", "#98b6ec", "#99c792", "#ef91a6"];
const ink = "#383048", ivory = "#fff1d6";
const lamps = { red: "#ff3956", amber: "#ffb42e", green: "#38ffaf" };

function streetMeshes() {
  const group = new T.Group();
  const toon = new T.MeshToonMaterial();
  const glow = new T.MeshBasicMaterial();
  const root = new T.Object3D(), part = new T.Object3D();
  const matrix = new T.Matrix4(), tint = new T.Color();
  const batches: T.InstancedMesh[] = [];
  function batch(geometry: T.BufferGeometry, capacity: number, material: T.Material = toon) {
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    batches.push(mesh);
    return (x: number, y: number, z: number, w: number, h: number, d: number,
            color: string, tilt = 0, roll = 0) => {
      part.position.set(x, y, z);
      part.rotation.set(tilt, 0, roll);
      part.scale.set(w, h, d);
      part.updateMatrix();
      mesh.setMatrixAt(mesh.count, matrix.multiplyMatrices(root.matrix, part.matrix));
      mesh.setColorAt(mesh.count++, tint.set(color));
    };
  }
  const box = batch(new RoundedBoxGeometry(1, 1, 1, 1, 0.14), 400);
  const oval = batch(new T.SphereGeometry(0.5, 10, 8), 200);
  const disc = batch(new T.CylinderGeometry(0.5, 0.5, 1, 14), 160);
  const bulb = batch(new T.SphereGeometry(0.5, 10, 6), 100, glow);
  function place(x: number, y: number, z: number, yaw: number) {
    root.position.set(x, y, z);
    root.rotation.y = yaw;
    root.updateMatrix();
  }
  function update(p: Run, low: boolean) {
    for (const mesh of batches) mesh.count = 0;
    const range = low ? 35 : 65;
    const near = (x: number, z: number) => Math.hypot(x - p.x, z - p.z) < range;
    for (const s of signals) {
      if (!near(s.x, s.z)) continue;
      place(s.x, 0, s.z, s.yaw);
      disc(0, 1.53, 0, 0.115, 3.06, 0.115, ink);
      disc(0, 0.17, 0, 0.28, 0.34, 0.28, ink);
      box(0, 3.03, 0, 0.52, 1.28, 0.36, "#403a54");
      const active = light(p.time, s.horizontal);
      for (const color of ["red", "amber", "green"] as const) {
        const y = 3.03 + (color === "red" ? 0.39 : color === "green" ? -0.39 : 0);
        box(0, y + 0.17, 0.23, 0.38, 0.05, 0.32, ink, 0.12);
        bulb(0, y, 0.19, 0.3, 0.3, 0.1, active === color ? lamps[color] : "#221f34");
      }
    }
    p.cars.forEach((car, i) => {
      const at = car.position * car.direction;
      const x = car.horizontal ? at : car.lane, z = car.horizontal ? car.lane : at;
      if (!near(x,z)) return;
      place(x, -0.06, z, car.horizontal ? car.direction * Math.PI / 2 : car.direction > 0 ? 0 : Math.PI);
      const paint = paints[i];
      oval(0, 0.012, 0, 2.08, 0.03, 4.08, "#766579");
      box(0, 0.59, 0, 1.87, 0.72, 3.88, paint);
      box(0, 1.14, -0.25, 1.66, 0.8, 2.56, "#556985");
      box(0, 1.53, -0.25, 1.69, 0.15, 2.41, ivory);
      box(0, 0.41, 0, 1.81, 0.13, 3.98, ivory);
      box(0, 0.63, 1.94, 0.68, 0.19, 0.04, ink);
      for (const sign of [-1,1]) {
        box(sign * 0.83, 1.22, -0.27, 0.07, 0.58, 0.1, paint);
        box(sign * 0.99, 1.05, 0.79, 0.25, 0.15, 0.18, paint);
        bulb(sign * 0.62, 0.72, 1.91, 0.41, 0.23, 0.09, "#fff5bb");
        bulb(sign * 0.64, 0.71, -1.91, 0.35, 0.24, 0.1, car.speed < 6 ? "#ff353f" : "#b43855");
        for (const axle of [-1.19, 1.19]) {
          disc(sign * 0.87, 0.33, axle, 0.65, 0.25, 0.65, ink, 0, Math.PI / 2);
          disc(sign * 1.005, 0.33, axle, 0.36, 0.04, 0.36, ivory, 0, Math.PI / 2);
        }
      }
    });
    for (let i = 0; i < 8; i++) {
      const { x, z, yaw } = walker(i, p.time);
      if (!near(x,z)) continue;
      const step = Math.sin(p.time * 7 + i);
      const bob = 0.04 * step * step;
      const skin = ["#f4bc93", "#ac674f", "#d78f67"][i % 3];
      const hair = [ink, "#874939", "#493147", "#d59053"][i % 4];
      place(x, 0, z, yaw);
      oval(0, 0.01, 0, 0.69, 0.025, 0.52, "#ad807f");
      box(0, 0.93 + bob, 0, 0.45, 0.62, 0.32, paints[i]);
      box(0, 0.94 + bob, -0.2, 0.36, 0.42, 0.18, "#855164");
      oval(0, 1.45 + bob, 0, 0.56, 0.6, 0.53, skin);
      oval(0, 1.58 + bob, -0.05, 0.61, 0.46, 0.57, hair);
      if (i % 2) oval(0, 1.78 + bob, -0.18, 0.27, 0.26, 0.27, hair);
      else disc(0, 1.62 + bob, 0.05, 0.69, 0.06, 0.69, ivory);
      for (const sign of [-1,1]) {
        const swing = sign * step;
        oval(sign * 0.11, 1.44 + bob, 0.24, 0.047, 0.084, 0.045, ink);
        box(sign * 0.26, 0.98 + bob, -swing * 0.09, 0.14, 0.44, 0.17, paints[i], swing * 0.42);
        oval(sign * 0.26, 0.75 + bob, -swing * 0.18, 0.14, 0.18, 0.14, skin);
        box(sign * 0.11, 0.41 + bob, swing * 0.12, 0.17, 0.65, 0.19, ink, -swing * 0.38);
        box(sign * 0.11, 0.09 + bob, 0.035 + swing * 0.24, 0.19, 0.16, 0.29, ivory);
      }
    }
    for (const mesh of batches) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  function dispose() {
    for (const mesh of batches) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
    toon.dispose();
    glow.dispose();
  }
  return { group, update, dispose };
}

export function StreetLife({p, low}: {p: Run; low: boolean}) {
  const scene = useMemo(streetMeshes, []);
  useEffect(() => scene.dispose, [scene]);
  useFrame(() => scene.update(p, low));
  return <primitive object={scene.group} />;
}
