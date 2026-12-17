/**
 * The shape each page's photos open through: projects use one from the brand itself,
 * services and articles one from their subject.
 * All points are in pixels from the centre of the photo.
 */
type Point = [x: number, y: number];
/** `grow` draws the shape from nothing, then `open` widens it until the photo is whole. */
type Opening = (grow: number, open: number) => string;
type Shape = (w: number, h: number) => (grow: number, open: number) => Point[];

const circle = (n: number, fn: (angle: number) => Point): Point[] =>
  Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Distance from the centre to the outline in one direction. */
function reach(outline: Point[], dx: number, dy: number) {
  let far = 0;
  outline.forEach(([ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length];
    const ex = bx - ax;
    const ey = by - ay;
    const det = ex * dy - ey * dx;
    if (Math.abs(det) < 1e-9) return;
    const along = (dx * ay - dy * ax) / det;
    const distance = (ex * ay - ey * ax) / det;
    if (along >= 0 && along <= 1 && distance > far) far = distance;
  });
  return far;
}

/** A closed outline (about 1 unit in radius) that simply gets bigger until it covers the photo. */
const solid =
  (outline: Point[], size: number): Shape =>
  (w, h) => {
    const start = size * Math.min(w, h);
    let full = 0;
    const edge = 24;
    for (let i = 0; i <= edge; i++) {
      const x = (i / edge - 0.5) * w;
      const y = (i / edge - 0.5) * h;
      for (const [px, py] of [[x, -h / 2], [x, h / 2], [-w / 2, y], [w / 2, y]]) {
        const d = Math.hypot(px, py);
        full = Math.max(full, d / reach(outline, px / d, py / d));
      }
    }
    full *= 1.02;
    return (grow, open) => {
      const scale = grow * start * (full / start) ** open;
      return outline.map(([x, y]) => [x * scale, y * scale]);
    };
  };

/** Two outlines with matching points; the first one stretches into the second. */
const stretch =
  (from: (w: number, h: number) => Point[], to: (w: number, h: number) => Point[]): Shape =>
  (w, h) => {
    const a = from(w, h);
    const b = to(w, h);
    return (grow, open) => {
      const t = open ** 1.7;
      return a.map(([x, y], i) => [lerp(x * grow, b[i][0], t), lerp(y * grow, b[i][1], t)]);
    };
  };

/** A line with thickness that swells up and down until it fills the photo. */
const line = (path: (w: number, h: number) => Point[], thickness: number): Shape =>
  stretch(
    (w, h) => {
      const points = path(w, h);
      const half = (thickness * h) / 2;
      const side = (sign: number) =>
        points.map(([x, y], i): Point => {
          const [px, py] = points[Math.max(0, i - 1)];
          const [nx, ny] = points[Math.min(points.length - 1, i + 1)];
          const length = Math.hypot(nx - px, ny - py);
          return [x + ((ny - py) / length) * half * sign, y - ((nx - px) / length) * half * sign];
        });
      return [...side(1), ...side(-1).reverse()];
    },
    (w, h) => {
      const n = path(w, h).length;
      const side = (y: number) =>
        Array.from({ length: n }, (_, i): Point => [(i / (n - 1) - 0.5) * w * 1.04, y]);
      return [...side(-h * 0.52), ...side(h * 0.52).reverse()];
    },
  );

const heart = circle(72, (a) => [
  Math.sin(a) ** 3,
  -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16,
]);

const treeRing = circle(72, (a) => {
  const r = 1 + 0.1 * Math.sin(2 * a + 0.6) + 0.08 * Math.sin(3 * a + 1) + 0.03 * Math.cos(5 * a);
  return [r * Math.cos(a), r * Math.sin(a)];
});

const waterRing = circle(72, (a) => [Math.cos(a), Math.sin(a)]);

const leaf = circle(72, (a) => {
  const x = Math.cos(a);
  const y = 0.44 * Math.sign(Math.sin(a)) * (1 - x * x);
  const tilt = -0.85;
  return [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)];
});

const dome = (r: number, y: number) =>
  Array.from({ length: 25 }, (_, i): Point => {
    const a = Math.PI * (1 + i / 24);
    return [r * Math.cos(a), y + r * Math.sin(a)];
  });

const rollOn: Point[] = [
  ...dome(0.46, -0.5),
  [0.46, 0],
  [0.42, 0.03],
  [0.42, 0.08],
  [0.52, 0.16],
  [0.52, 0.94],
  [0.46, 1],
  [-0.46, 1],
  [-0.52, 0.94],
  [-0.52, 0.16],
  [-0.42, 0.08],
  [-0.42, 0.03],
  [-0.46, 0],
];

const arch: Point[] = [...dome(0.66, -0.3), [0.66, 1], [-0.66, 1]];

/** Heartbeat on a monitor: across the photo, as fractions of its width and height. */
const beat: Point[] = [
  [-0.46, 0.02],
  [-0.2, 0.02],
  [-0.15, -0.06],
  [-0.1, 0.02],
  [-0.06, 0.02],
  [-0.01, -0.3],
  [0.06, 0.26],
  [0.11, -0.05],
  [0.14, 0.02],
  [0.46, 0.02],
];

const smile = (w: number, h: number) =>
  Array.from({ length: 33 }, (_, i): Point => {
    const a = Math.PI * lerp(0.94, 0.06, i / 32);
    const r = 0.3 * Math.min(w, h);
    return [r * Math.cos(a), r * Math.sin(a) - r * 0.5];
  });

/** Three strokes of the monogram, stacked like floors. */
const floors = (left: number, rights: number[], middles: number[], half: number) =>
  rights.flatMap((right, i): Point[] => [
    [left, middles[i] - half],
    [right, middles[i] - half],
    [right, middles[i] + half],
    [left, middles[i] + half],
  ]);

/** The petal from the logo: a square with two opposite corners rounded off. */
const petal: Point[] = [
  [-1, -1],
  ...Array.from({ length: 17 }, (_, i): Point => {
    const a = (i / 16 - 1) * (Math.PI / 2);
    return [-0.4 + 1.4 * Math.cos(a), 0.4 + 1.4 * Math.sin(a)];
  }),
  [1, 1],
  ...Array.from({ length: 17 }, (_, i): Point => {
    const a = (i / 16 + 1) * (Math.PI / 2);
    return [0.4 + 1.4 * Math.cos(a), -0.4 + 1.4 * Math.sin(a)];
  }),
];

const can: Point[] = [
  [-0.42, -1],
  [0.42, -1],
  [0.52, -0.86],
  [0.52, 0.88],
  [0.42, 1],
  [-0.42, 1],
  [-0.52, 0.88],
  [-0.52, -0.86],
];

const billboard: Point[] = [
  [-1, -0.62],
  [1, -0.62],
  [1, 0.34],
  [0.09, 0.34],
  [0.09, 0.9],
  [-0.09, 0.9],
  [-0.09, 0.34],
  [-1, 0.34],
];

/** An open door with its light falling on the floor. */
const doorway: Point[] = [
  [-0.48, -1],
  [0.48, -1],
  [0.48, 0.55],
  [0.86, 0.95],
  [-0.86, 0.95],
  [-0.48, 0.55],
];

/** Blocks standing on one shelf: left edge, right edge and top of each. */
const standing = (blocks: [number, number, number][], shelf: number) =>
  blocks.flatMap(([left, right, top]): Point[] => [
    [left, shelf],
    [left, top],
    [right, top],
    [right, shelf],
  ]);

/** The same blocks grown side by side until they fill the photo. */
const filled = (n: number) => (w: number, h: number) =>
  standing(
    Array.from({ length: n }, (_, i): [number, number, number] => [
      (i / n - 0.51) * w,
      ((i + 1) / n - 0.49) * w,
      -0.51 * h,
    ]),
    0.51 * h,
  );

const shapes: Record<string, Shape> = {
  "little-hearts": solid(heart, 0.26),
  "amidst-nature": solid(treeRing, 0.25),
  "pulse-of-life": line((w, h) => beat.map(([x, y]) => [x * w, y * h]), 0.05),
  orlyn: solid(waterRing, 0.24),
  "entrust-designs": stretch(
    (w, h) => {
      const s = Math.min(w, h);
      return floors(-0.27 * s, [0.27 * s, 0.19 * s, 0.27 * s], [-0.19 * s, 0, 0.19 * s], 0.055 * s);
    },
    (w, h) => floors(-0.51 * w, [0.51 * w, 0.51 * w, 0.51 * w], [-h / 3, 0, h / 3], 0.18 * h),
  ),
  "isaf-dental-studio": line(smile, 0.13),
  intech: stretch(
    (w, h) => [
      [0.2 * h, -0.36 * h],
      [0.36 * h, -0.36 * h],
      [-0.2 * h, 0.36 * h],
      [-0.36 * h, 0.36 * h],
    ],
    (w, h) => [
      [-0.51 * w, -0.51 * h],
      [0.51 * w + 0.6 * h, -0.51 * h],
      [0.51 * w, 0.51 * h],
      [-0.51 * w - 0.6 * h, 0.51 * h],
    ],
  ),
  "emami-naturally-lovely": solid(leaf, 0.36),
  "fair-and-handsome": solid(rollOn, 0.32),
  "vsh-hospital": solid(arch, 0.28),
  // Services
  "brand-identity": solid(petal, 0.22),
  packaging: solid(can, 0.3),
  "art-direction": solid(billboard, 0.33),
  // Articles
  "one-mark-two-scales": stretch((w, h) => {
    const s = Math.min(w, h);
    return standing([[-0.36 * s, -0.2 * s, 0.06 * s], [-0.12 * s, 0.36 * s, -0.26 * s]], 0.22 * s);
  }, filled(2)),
  "reading-a-shelf": stretch((w, h) => {
    const s = Math.min(w, h);
    return standing(
      [0, 1, 2, 3].map((i) => [(i * 0.19 - 0.36) * s, (i * 0.19 - 0.21) * s, -0.2 * s]),
      0.2 * s,
    );
  }, filled(4)),
  "designing-for-a-lobby": solid(doorway, 0.28),
};

/**
 * How the second photo is zoomed while it is still a small shape. Only set when the usual
 * zoom into the middle is too pale for the shape to read against the page.
 */
export const focus: Record<string, { scale: number; origin: string }> = {
  "isaf-dental-studio": { scale: 2.7, origin: "92% 48%" },
  "entrust-designs": { scale: 3.2, origin: "100% 100%" },
  "art-direction": { scale: 1.05, origin: "50% 50%" },
};

/** Clip path for a page's photo, for a photo of this size. */
export function opening(slug: string, w: number, h: number): Opening {
  const draw = (shapes[slug] ?? solid(waterRing, 0.24))(w, h);
  return (grow, open) =>
    open >= 1
      ? "none"
      : `polygon(${draw(grow, open)
          .map(([x, y]) => `${(x + w / 2).toFixed(1)}px ${(y + h / 2).toFixed(1)}px`)
          .join(",")})`;
}
