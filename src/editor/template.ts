import type { Id } from "../core/types";
import { models } from "../engine";
import { lessons } from "../education";
import { catalog } from "../catalog";
import type { Activity } from "./config";
export function template(id: Id, lang: 0 | 1): Activity {
  const fields = models[id].fields;
  const l = lessons[id];
  return {
    version: 1,
    id,
    title: catalog[id].name[lang],
    initial: Object.fromEntries(fields.map((f) => [f.key, f.value])),
    ranges: Object.fromEntries(
      fields.map((f) => [f.key, { min: f.min, max: f.max }]),
    ),
    theory: l.theory[lang],
    steps: l.steps.map((s) => s[lang]),
    question: l.exercise[lang],
    hz: id === "spring" ? 60 : 20,
    minRecords: 3,
  };
}
