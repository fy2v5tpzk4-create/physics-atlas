export const ids = [
  "pendulum",
  "fall",
  "spring",
  "lever",
  "ohm",
  "incline",
  "collision",
  "density",
  "pressure",
  "buoyancy",
  "series",
  "parallel",
  "reflection",
  "refraction",
  "lens",
  "tir",
  "wave",
  "interference",
  "standing",
  "diffraction",
  "doppler",
  "projectile",
  "newton",
  "hydraulic",
  "heat",
  "cooling",
  "phase",
  "gas",
  "conduction",
  "power",
  "rc",
  "magnet",
  "induction",
  "energy",
  "builder",
] as const;
export type Id = (typeof ids)[number];
export type Values = Record<string, number>;
export type Pair = readonly [string, string]; // English, Chinese
export type Field = {
  hidden?: boolean;
  key: string;
  label: Pair;
  unit: string;
  min: number;
  max: number;
  step: number;
  value: number;
};
export type Metric = {
  optional?: boolean;
  key: string;
  label: Pair;
  unit: string;
};
export type Model = {
  fields: Field[];
  metrics: Metric[];
  init: (p: Values) => Values;
  step: (s: Values, p: Values, dt: number) => Values;
  read: (s: Values, p: Values) => Values;
  warning?: (p: Values) => Pair | undefined;
};
export type SceneProps = {
  p: Values;
  s: Values;
  r: Values;
  lang: 0 | 1;
  setMany?: (patch: Values) => void;
  set: (key: string, value: number) => void;
};
export type Entry = {
  code: string;
  name: Pair;
  topic: number;
  level: number;
  time: number;
  hint: Pair;
  desc: Pair;
  axes: [string, string];
  static?: boolean;
};
