import { checked, field, metric, tick } from "../../engine/shared";

const degree = Math.PI / 180;
const incidence = (value: number) =>
  field("angle", "Incidence angle", "入射角", "°", 0, 89.9, 0.1, value);
const optional = (key: string, en: string, zh: string, unit: string) => ({
  ...metric(key, en, zh, unit),
  optional: true,
});
const stationary = { init: () => ({ t: 0 }), step: tick };

const reflection = checked({
  ...stationary,
  fields: [incidence(40)],
  metrics: [
    metric("reflected", "Reflection angle", "反射角", "°"),
    metric("separation", "Ray separation", "两光线夹角", "°"),
    metric("turn", "Change in direction", "传播方向改变角", "°"),
  ],
  read: (_, p) => ({
    reflected: p.angle,
    separation: 2 * p.angle,
    turn: 180 - 2 * p.angle,
  }),
});

// Compare in angular space to keep inverse-sine round-off at the critical
// boundary from fabricating either a subcritical angle or total reflection.
export function refract(n1: number, n2: number, angleDeg: number) {
  if (![n1, n2].every((n) => Number.isFinite(n) && n > 0))
    throw new RangeError("indices");
  if (!(angleDeg >= 0 && angleDeg <= 90)) throw new RangeError("incidence");
  const critical = n1 > n2 ? Math.asin(n2 / n1) / degree : null;
  if (n1 === n2 || angleDeg === 0) return { angle: angleDeg, critical };
  if (critical !== null) {
    if (Math.abs(angleDeg - critical) <= 8 * Number.EPSILON * critical)
      return { angle: 90, critical };
    if (angleDeg > critical) return { angle: null, critical };
  }
  const sine = (n1 / n2) * Math.sin(angleDeg * degree);
  return { angle: Math.asin(Math.min(1, sine)) / degree, critical };
}

const refraction = checked({
  ...stationary,
  fields: [
    incidence(30),
    field("n1", "Incident index n₁", "入射介质折射率 n₁", "", 1, 2.5, 0.001, 1),
    field("n2", "Exit index n₂", "第二介质折射率 n₂", "", 1, 2.5, 0.001, 1.5),
  ],
  metrics: [
    optional("transmitted", "Refraction angle", "折射角", "°"),
    optional("critical", "Critical angle", "临界角", "°"),
    metric("tir", "Total reflection (1 = yes)", "全反射（1 = 是）", ""),
    metric("sinI", "sin i", "sin i", ""),
    optional("sinT", "sin t", "sin t", ""),
  ],
  read(_, p) {
    const { angle, critical } = refract(p.n1, p.n2, p.angle);
    return {
      transmitted: angle ?? NaN,
      critical: critical ?? NaN,
      tir: Number(angle === null),
      sinI: Math.sin(p.angle * degree),
      sinT: angle === null ? NaN : Math.sin(angle * degree),
    };
  },
});

export const objectHeight = 0.005,
  aperture = 0.012;

const lens = checked({
  ...stationary,
  fields: [
    field(
      "focal",
      "Focal length |f|",
      "焦距绝对值 |f|",
      "m",
      0.1,
      0.25,
      0.005,
      0.1,
    ),
    field("object", "Object distance u", "物距 u", "m", 0.08, 0.6, 0.005, 0.3),
    field(
      "screen",
      "Screen distance d",
      "光屏距离 d",
      "m",
      0.02,
      0.6,
      0.005,
      0.15,
    ),
    field("diverging", "Diverging lens", "凹透镜", "", 0, 1, 1, 0),
  ],
  metrics: [
    optional("image", "Image distance v", "像距 v", "m"),
    optional("magnification", "Magnification", "放大率", ""),
    optional("height", "Signed image height", "带符号像高", "m"),
    metric("blur", "Spot diameter on screen", "光屏上光斑直径", "m"),
    metric("inverseObject", "1/u", "1/u", "m⁻¹"),
    metric("inverseImage", "1/v", "1/v", "m⁻¹"),
    metric("signedFocal", "Signed focal length", "带符号焦距", "m"),
  ],
  read(_, p) {
    const f = p.diverging ? -p.focal : p.focal,
      u = p.object;
    // An exactly collimated pencil has zero vergence and no finite image.
    const inverseImage = (u - f) / (u * f);
    const image = inverseImage === 0 ? NaN : 1 / inverseImage;
    const magnification = -image / u;
    const mismatch = Math.abs(1 - p.screen * inverseImage);
    return {
      image,
      magnification,
      height: magnification * objectHeight,
      blur: mismatch < 1e-14 ? 0 : aperture * mismatch,
      inverseObject: 1 / u,
      inverseImage,
      signedFocal: f,
    };
  },
  warning: (p) =>
    !p.diverging && p.object === p.focal
      ? [
          "Parallel output rays. There is no finite image or magnification.",
          "出射光线平行，有限像距和放大率无定义。",
        ]
      : undefined,
});

export const models = { reflection, refraction, lens };
