import * as T from "three";
import { lots, trees, stairs, planters } from "@/game/world/terrain";
import { cv } from "@/data/cv";
type Shape = [
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
  lit?: boolean,
];
type Instance = { pose: T.Object3D; color: T.Color };
export function scenery(low: boolean) {
  const g = new T.Group();
  const box = new T.BoxGeometry(),
    ball = new T.IcosahedronGeometry(1, low ? 0 : 1),
    cyl = new T.CylinderGeometry(1, 1, 1, low ? 12 : 24),
    blade = new T.ConeGeometry(1, 1, 3);
  const batches = new Map<T.BufferGeometry, Map<string, Instance[]>>();
  const windows = new T.MeshBasicMaterial({ color: "#fff0b3" });
  const wind = { value: 0 };
  function add(
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    lit = false,
  ) {
    const kind =
      geo === blade ? "grass" : c === "light" ? "window" : lit ? "lit" : "toon";
    if (!batches.has(geo)) batches.set(geo, new Map());
    const groups = batches.get(geo)!;
    if (!groups.has(kind)) groups.set(kind, []);
    const pose = new T.Object3D();
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    groups
      .get(kind)!
      .push({ pose, color: new T.Color(c === "light" ? "#ffffff" : c) });
    return pose;
  }
  const b = (...a: Shape) => add(box, ...a),
    o = (...a: Shape) => add(ball, ...a),
    r = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      c: string,
      l = false,
    ) => add(cyl, x, y, z, w, h, w, c, l);
  const dark = "#56435b",
    stone = "#f3c29d",
    white = "#ffedcb",
    blue = "#65d3dc",
    gold = "#ffe196";
  let seed = 328;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function word(
    s: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    dir = 1,
  ) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 224;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 224);
    ctx.fillStyle = "#fff2c8";
    ctx.font = "bold 128px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(s, 512, 155, 930);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    m.position.set(x, y, z);
    m.rotation.y = dir === 1 ? 0 : Math.PI;
    g.add(m);
  }
  b(0, -0.16, 0, 150, 0.2, 150, "#a79ca8");
  for (const x of [-53, 0, 53])
    for (const z of [-53, 0, 53])
      b(x, -0.06, z, x ? 44 : 42, 0.12, z ? 44 : 42, "#eecaaa");
  for (let i = -18; i <= 18; i++) {
    b(i * 1.15, 0.001, 0, 0.016, 0.002, 42, "#daaf92");
    b(0, 0.001, i * 1.15, 42, 0.002, 0.016, "#daaf92");
  }
  for (const x of [-26, 26]) {
    for (let i = -73; i < 75; i += 4)
      if (Math.abs(Math.abs(i) - 26) > 10) {
        b(x, -0.055, i, 0.15, 0.01, 1.7, white);
        b(i, -0.055, x, 1.7, 0.01, 0.15, white);
      }
    for (const z of [-26, 26])
      for (const k of [-7, 7])
        for (let a = -4; a < 5; a++) {
          b(x + a, -0.055, z + k, 0.53, 0.01, 2.8, white);
          b(x + k, -0.055, z + a, 2.8, 0.01, 0.53, white);
        }
  }
  for (const { x, z, job, h, floors, dir, width: w, terrace } of lots) {
    const front = z + dir * 7.5;
    if (job < 0) {
      const col = ["#ffa389", "#a8c8c5", "#ebb097", "#d1a0b2", "#eac18c"][
        Math.floor(rand() * 5)
      ];
      b(x, (h - 0.17) / 2, z, 15, h - 0.17, 15, col);
      b(x, h - 0.1, z, 15, 0.2, 15, white);
      if (terrace) {
        // Leave the southern edge open for the jumping route.
        for (const side of [-1, 1]) {
          b(x + side * 7.38, h + 0.22, z, 0.24, 0.44, 15, stone);
          for (const u of [-5, -2, 2, 5]) {
            b(x + side * 6.9, h + 0.32, z + u, 0.65, 0.64, 1.9, white);
            o(x + side * 6.9, h + 0.97, z + u, 0.46, 0.64, 0.94, "#68ae89");
          }
        }
        b(x, h + 0.25, z - 7.4, 15, 0.5, 0.23, stone);
        for (let k = 0; k < 24; k++) {
          const a = (k * Math.PI) / 12;
          b(
            x + 4 * Math.sin(a),
            h + 0.014,
            z + 4 * Math.cos(a),
            0.89,
            0.024,
            0.14,
            "#bc8cc7",
          ).rotation.y = a;
        }
      }
      if (!terrace) {
        b(x - 3, h + 1, z, 5, 2, 5, col);
        r(x + 3, h + 1, z - 2, 1.45, 2.4, "#966b64");
        for (const side of [-1, 1])
          b(x, h + 0.3, z + side * 7.25, 15, 0.6, 0.35, white);
      }
      for (let k = 0; k < floors; k++) {
        const y = k * 2.8 + 1.4;
        for (let a = -2; a <= 2; a++)
          for (const side of [-1, 1]) {
            const tint = rand() < 0.33 ? "light" : "#737795";
            b(x + a * 2.7, y, z + side * 7.525, 1.74, 1.78, 0.08, tint, true);
            b(
              x + side * 7.525,
              y,
              z + a * 2.7,
              0.08,
              1.78,
              1.74,
              rand() < 0.23 ? "light" : "#69798a",
              true,
            );
          }
        if (k % 2 === 1) {
          b(x, y - 0.95, front + dir * 0.37, 13, 0.23, 0.92, white);
          b(x, y - 0.19, front + dir * 0.79, 13, 0.09, 0.09, dark);
          for (let i = -6; i <= 6; i++)
            b(x + i, y - 0.56, front + dir * 0.79, 0.06, 0.77, 0.06, dark);
        }
      }
      const tone = rand() > 0.5 ? "#d86d5c" : "#458b84";
      for (let a = -6; a <= 6; a++)
        b(
          x + a,
          2.52,
          front + dir * 0.67,
          1,
          0.18,
          1.5,
          a % 2 ? tone : white,
        ).rotation.x = dir * 0.19;
      b(x, 0.99, front + dir * 0.08, 1.85, 2, 0.16, dark);
      b(x, 1.05, front + dir * 0.18, 1.48, 1.72, 0.09, "#719098");
      continue;
    }
    const tone = [
      "#c65d64",
      "#518397",
      "#599878",
      "#935e72",
      "#447184",
      "#9c6435",
    ][job];
    const face = (
      u: number,
      y: number,
      v: number,
      W: number,
      H: number,
      D: number,
      color: string,
    ) => b(x + u, y, front + dir * v, W, H, D, color);
    // Storefront, side piers and projecting canopy.
    face(0, 2, -0.55, w, 4, 1.14, stone);
    for (const side of [-1, 1]) {
      const span = (w - 4) / 2;
      face(side * (2 + span / 2), 1.67, 0.045, span - 0.5, 2.55, 0.17, tone);
      face(
        side * (2 + span / 2),
        1.67,
        0.15,
        span - 0.8,
        2.24,
        0.09,
        "#79969d",
      );
      face(side * (2 + span / 2), 1.67, 0.21, 0.11, 2.25, 0.1, white);
      face(side * (2 + span / 2), 0.46, 0.23, span - 0.4, 0.2, 0.5, white);
    }
    for (const i of [-1, 1]) {
      face(i * (w / 2 - 0.18), h / 2, 0, 0.46, h, 0.65, white);
      face(i * 1.62, 1.64, 0.44, 0.24, 3.4, 0.37, white);
      face(i * 0.77, 1.44, 0.36, 1.45, 2.87, 0.24, "#456080");
      face(i * 0.18, 1.47, 0.52, 0.07, 0.7, 0.11, gold);
    }
    face(0, 1.53, 0.1, 3.32, 3.08, 0.42, dark);
    face(0, 3.26, 0.54, Math.min(w, 8), 0.3, 2.35, tone);
    word(
      cv.jobs[job].company,
      x,
      4.21,
      front + dir * 0.62,
      Math.min(11, Math.max(3.6, cv.jobs[job].company.length * 0.62)),
      1.44,
      tone,
      dir,
    );
    if (job === 1) {
      for (let i = 0; i < 3; i++) {
        b(x, h + 0.78 + 1.33 * i, z, 6.8 - 1.73 * i, 1.4, 11 - i * 3, tone);
        b(x, h + 1.46 + 1.33 * i, z, 7 - 1.73 * i, 0.21, 11.1 - i * 3, white);
      }
      r(x, h + 5.37, z, 0.095, 3.2, dark);
      o(x, h + 7, z, 0.28, 0.28, 0.28, gold, true);
      for (const a of [-2, 0, 2]) face(a, 14.5, 0, 0.22, 18, 0.73, "#ffdcaa");
      for (let i = 0; i < 6; i++)
        for (const a of [-3, -1, 1, 3])
          face(
            a,
            6.5 + 2.92 * i,
            0.07,
            1.25,
            1.58,
            0.28,
            (a + 2 * i) % 3 === 0 ? "light" : "#847896",
          );
    } else if (job === 0) {
      b(x, h + 0.25, z, 15.7, 0.5, 15.7, white);
      b(x - 3, h + 1.4, z, 7, 2.4, 8, tone);
      for (const u of [-5, 0, 5]) face(u, 10, 0.1, 0.46, 8.6, 0.28, tone);
    } else if (job === 2) {
      for (let i = 0; i < 3; i++) {
        b(
          x,
          h + 0.42 + i * 0.84,
          z,
          13 - 3 * i,
          0.84,
          11 - 2 * i,
          i === 1 ? white : tone,
        );
      }
    } else if (job === 3) {
      for (const a of [-6, -4, -2, 2, 4, 6])
        face(a, 10, 0.15, 0.4, 17, 0.54, white);
      b(x, h + 0.35, z, 16, 0.7, 16, tone);
    } else if (job === 4) {
      b(x, h + 0.25, z, 15.8, 0.5, 15.8, white);
      for (let i = 0; i < 4; i++)
        face(0, 6 + 3 * i, 0.32, 15, 0.38, 0.87, tone);
    } else {
      b(x + 3.5, h + 2.4, z, 7, 4.8, 13, stone);
      b(x + 3.5, h + 4.9, z, 7.3, 0.25, 13.2, tone);
    }
    for (let i = 0; i < 3; i++)
      face(0, 5.2 + (i * (h - 5)) / 3, 0.35, w, 0.22, 0.91, white);
  }
  for (const { x, z, w, d, h } of stairs) {
    b(x, h / 2, z, w, h, d, "#b496ba");
    b(x, h - 0.08, z, w, 0.16, d, white);
    b(x - w / 2 - 0.02, h - 0.5, z, 0.05, 0.52, 0.52, "#ffc167").rotation.x =
      Math.PI / 4;
  }
  for (const { x, z } of planters) {
    b(x, 0.29, z, 2, 0.58, 1, stone);
    for (let i = -1; i <= 1; i++)
      o(
        x + 0.56 * i,
        0.87,
        z,
        0.49,
        0.38 + rand() * 0.6,
        0.44,
        i ? "#72aa71" : "#aad875",
      );
  }
  const wood = "#b26648";
  function tree(x: number, z: number, h: number) {
    r(x, 2 * h, z, 0.24 * h, 4 * h, "#79505a");
    for (let i = 0; i < 8; i++) {
      let a = i * 2.4,
        u = Math.sin(a),
        v = Math.cos(a);
      let branch = r(
        x + u * 0.6 * h,
        3.4 * h,
        z + v * 0.6 * h,
        0.121 * h,
        2.24 * h,
        "#815158",
      );
      branch.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(u, 1.16, v).normalize(),
      );
      let X = x + u * 1.8 * h,
        Z = z + v * 1.8 * h,
        Y = (4.55 + rand() * 1.3) * h;
      o(
        X,
        Y,
        Z,
        2.13 * h,
        1.59 * h,
        2 * h,
        ["#c594df", "#d7a6df", "#ab83cf", "#e4afdf"][i % 4],
      );
      for (let j = 0; j < 10; j++)
        o(
          X + (rand() - 0.5) * 3.2,
          Y + (rand() - 0.5) * 2.5,
          Z + (rand() - 0.5) * 3,
          0.49,
          0.45,
          0.55,
          rand() > 0.3 ? "#dda2ec" : "#bd8fd7",
        );
    }
  }
  for (const [x, z, h] of trees) tree(x, z, h);
  for (let k of [-1, 1]) {
    for (let a of [-1, 1]) {
      b(k * 12, 0.095, a * 12, 16.4, 0.19, 16.4, stone);
      b(k * 12, 0.2, a * 12, 16, 0.1, 16, "#9bcb80");
      for (let i = 0; i < 270; i++) {
        let x = k * (4.2 + rand() * 14),
          z = a * (4.2 + rand() * 14);
        o(x, 0.35, z, 0.14, 0.12, 0.13, rand() > 0.38 ? "#ffede2" : "#fc8263");
      }
    }
    for (let z of [5.4, -5.4]) {
      let x = k * 3.27;
      for (let f = 0; f < 4; f++)
        b(
          x + k * (f < 2 ? 0.31 : 0),
          [0.96, 0.77, 0.52, 0.42][f],
          z,
          f < 2 ? 0.1 : 0.77,
          0.14,
          2.65,
          wood,
        );
      for (let i of [-1, 1]) b(x, 0.24, z + i * 0.99, 0.64, 0.48, 0.12, dark);
    }
    for (let z of [7.4, -7.4]) {
      let x = k * 3.55;
      r(x, 0.19, z, 0.225, 0.38, dark);
      r(x, 1.65, z, 0.073, 3.3, dark);
      r(x, 3.23, z, 0.31, 0.14, dark);
      r(x, 3.61, z, 0.24, 0.67, "#fff3b3", true);
      r(x, 4, z, 0.37, 0.12, dark);
      add(new T.ConeGeometry(0.43, 0.32, 8), x, 4.21, z, 1, 1, 1, dark);
      r(x, 4.46, z, 0.052, 0.23, dark);
      for (let i of [-1, 1])
        b(x + i * 0.195, 3.62, z + 0.155, 0.035, 0.76, 0.035, dark);
    }
    for (let i = 0; i < 75; i++) {
      let a = o(
        k * (1.45 + rand() * 2.33),
        0.014,
        rand() * 12,
        0.06,
        0.013,
        0.032,
        "#cd8dbc",
      );
      a.rotation.y = rand() * 6;
    }
  }
  for (let [w, y, h, c] of [
    [3.6, 0.07, 0.14, stone],
    [3.24, 0.35, 0.5, "#eaab8b"],
    [3.37, 0.62, 0.19, white],
    [3.09, 0.72, 0.06, blue],
    [0.59, 1.3, 1.2, white],
    [1.32, 1.86, 0.24, stone],
    [1.44, 2.06, 0.2, white],
    [1.36, 2.18, 0.09, blue],
    [0.28, 2.5, 0.72, white],
    [0.72, 2.91, 0.13, stone],
    [0.77, 3.04, 0.14, white],
  ] as [number, number, number, string][])
    r(0, y, 0, w, h, c);
  const jets: T.TubeGeometry[] = [];
  for (let i = 0; i < 18; i += low ? 2 : 1) {
    let a = (i * Math.PI) / 9;
    for (let l = 0; l < 3; l++) {
      let pts = [];
      for (let j = 0; j < 13; j++) {
        let f = j / 12,
          d = [1.28, 0.67, 0.04][l] + f * [1.32, 0.57, 0.51][l];
        pts.push(
          new T.Vector3(
            Math.sin(a) * d,
            [2.18, 3.13, 3.15][l] +
              f * [0.9, 0.5, 3.3][l] -
              f * f * [2.35, 1.46, 3.35][l],
            Math.cos(a) * d,
          ),
        );
      }
      add(
        (jets[l] ??= new T.TubeGeometry(
          new T.CatmullRomCurve3(pts),
          14,
          0.038,
          5,
          false,
        )),
        0,
        0,
        0,
        1,
        1,
        1,
        i % 2 ? "#c2f5ff" : "#86e0ee",
        true,
      ).rotation.y = a;
    }
  }
  b(-5.9, 1.38, -2, 4, 2.7, 2.7, "#507678");
  b(-5.9, 2.98, -2, 4.6, 0.21, 3.2, dark);
  word("DIARIOS", -5.9, 2.57, -0.61, 3.8, 0.69, "#285661");
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 7; i++)
      b(
        -7.4 + i * 0.5,
        0.53 + j * 0.56,
        -0.55,
        0.43,
        0.51,
        0.12,
        [white, "#d99471", "#8399b0"][Math.floor(rand() * 3)],
      );
  const awning = new T.ConeGeometry(2, 0.68, 1, 1, true, 0, Math.PI / 6);
  for (let x of [5.9, 10]) {
    r(x, 1.47, -1, 0.055, 2.94, wood);
    r(x, 0.94, -1, 0.86, 0.12, white);
    for (let j = 0; j < 12; j++)
      add(awning, x, 3, -1, 1, 1, 1, j % 2 ? white : "#ef785b").rotation.y =
        (j * Math.PI) / 6;
    for (let a of [-1, 1]) {
      b(x + a * 1.14, 0.5, -1, 0.57, 0.12, 0.69, wood);
      b(x + a * 1.4, 0.88, -1, 0.12, 0.71, 0.68, wood);
      r(x + a * 1.14, 0.25, -1, 0.09, 0.5, dark);
    }
  }
  for (let k of [-1, 1]) {
    for (let i = 0; i < (low ? 320 : 840); i++) {
      let x = k * (4 + rand() * 12),
        z = (i % 2 ? -1 : 1) * (4 + rand() * 15);
      add(
        blade,
        x,
        0.39,
        z,
        0.045,
        0.25 + rand() * 0.24,
        0.045,
        rand() > 0.5 ? "#98c562" : "#c2d572",
      ).rotation.z = rand() * 0.6;
    }
  }
  word("CAFÉ", 5.35, 1.05, 1, 1.38, 0.58, "#75444a");
  b(5.35, 0.72, 0.89, 1.5, 1.3, 0.19, wood);
  for (let i = 0; i < 19; i++)
    b(
      -7.4 + (i % 7) * 0.5,
      0.61 + Math.floor(i / 7) * 0.56,
      -0.48,
      0.35,
      0.095,
      0.025,
      "#745463",
    );
  // Compile transforms once. Animation only changes shared uniforms.
  for (const [geometry, groups] of batches)
    for (const [kind, items] of groups) {
      const material =
        kind === "window"
          ? windows
          : kind === "lit"
            ? new T.MeshBasicMaterial()
            : new T.MeshToonMaterial({
                side: geometry === awning ? T.DoubleSide : T.FrontSide,
              });
      if (kind === "grass")
        material.onBeforeCompile = (shader) => {
          shader.uniforms.wind = wind;
          shader.vertexShader =
            "uniform float wind;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\n transformed.x+=1.8*(position.y+.5)*sin(wind*2.+instanceMatrix[3].x+instanceMatrix[3].z);",
            );
        };
      const mesh = new T.InstancedMesh(geometry, material, items.length);
      items.forEach(({ pose, color }, i) => {
        pose.updateMatrix();
        mesh.setMatrixAt(i, pose.matrix);
        mesh.setColorAt(i, color);
      });
      mesh.receiveShadow = true;
      mesh.castShadow =
        (kind === "toon" && geometry !== ball) || (geometry === ball && !low);
      g.add(mesh);
    }
  return { g, windows, wind };
}
