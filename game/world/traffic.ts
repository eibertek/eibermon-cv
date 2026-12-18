// Distances along each lane increase in the direction of travel.
export const junctions = [-26, 26];
export const stopOffset = 10.6;
export type Lane = {
  horizontal: boolean;
  road: number;
  direction: number;
  lane: number;
};
export const lanes = [false, true].flatMap((horizontal) =>
  junctions.flatMap((road) =>
    [1, -1].map((direction) => ({
      horizontal, road, direction,
      lane: road + (horizontal ? 1 : -1) * direction * 2.4,
    })),
  ),
);
export const signals = lanes.flatMap((lane) =>
  junctions.map((center) => {
    const side = lane.road + Math.sign(lane.lane - lane.road) * 7.2;
    const approach = center - lane.direction * 6.2;
    return {
      horizontal: lane.horizontal,
      x: lane.horizontal ? approach : side,
      z: lane.horizontal ? side : approach,
      yaw: (lane.horizontal ? Math.PI / 2 : 0) + (lane.direction > 0 ? Math.PI : 0),
    };
  }),
);
export function light(time: number, horizontal: boolean) {
  const phase = (time + (horizontal ? 0 : 10)) % 20;
  return phase < 5 ? "green" : phase < 6.5 ? "amber" : "red";
}

export function createTraffic() {
  const start = [-53, 15.4, -21, 59, -32, 43, 7, -61];
  return lanes.map((lane, i) => ({
    ...lane, position: start[i], speed: i === 1 ? 0 : 7,
  }));
}
type Car = ReturnType<typeof createTraffic>[number];

export function advanceTraffic(cars: Car[], time: number, dt: number, x: number, z: number) {
  for (const car of cars) {
    const { horizontal, direction, position } = car;
    let space = Infinity;
    for (const center of junctions) {
      const remaining = center - stopOffset - position;
      if (remaining < 0 || remaining > 18) continue;
      // A car delayed by the player must clear the crossing first.
      if (light(time, horizontal) !== "green" || cars.some((other) =>
        other.horizontal !== horizontal &&
        other.road === center * direction &&
        Math.abs(other.position - car.road * other.direction) < stopOffset
      )) space = Math.min(space, remaining);
    }
    const ahead = (horizontal ? x : z) * direction - position;
    if (Math.abs((horizontal ? z : x) - car.lane) < 1.65 && ahead > 0)
      space = Math.min(space, Math.max(0, ahead - 3.1));
    const target = Math.min(7, Math.sqrt(8 * space));
    car.speed = Math.min(target, car.speed + dt * 3.5);
    car.position += Math.min(space, dt * car.speed);
    if (car.position > 78) car.position -= 156;
  }
}

// The plaza has a one-metre pavement strip outside the raised flowerbeds.
export function walker(i: number, time: number) {
  const radius = 20.45, side = 2 * radius;
  const s = ((i * side / 2 + 15.5 + time * 1.25) % (4 * side) + 4 * side) % (4 * side);
  const edge = Math.floor(s / side);
  const along = s % side - radius;
  const x = edge === 0 ? along : edge === 1 ? radius : edge === 2 ? -along : -radius;
  const z = edge === 0 ? -radius : edge === 1 ? along : edge === 2 ? radius : -along;
  return { x, z, yaw: (1 - edge) * Math.PI / 2 };
}
