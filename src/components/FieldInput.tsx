import { useEffect, useId, useLayoutEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Field } from "../core/types";
import "./field.css";

export function FieldInput({
  field: f,
  value,
  set,
  lang,
}: {
  field: Field;
  value: number;
  set: (k: string, v: number) => void;
  lang: 0 | 1;
}) {
  const [draft, edit] = useState<string>();
  const [rejected, reject] = useState<string>();
  useEffect(() => {
    if (rejected === undefined) return;
    const timeout = setTimeout(() => reject(undefined), 7000);
    return () => clearTimeout(timeout);
  }, [rejected]);
  // Clear stale drafts during the commit. A passive effect can erase a new
  // edit made between the field appearing and that effect running.
  useLayoutEffect(() => {
    reject(undefined);
    edit(undefined);
  }, [value]);
  const help = useId();
  const label = f.label[lang];
  const { min, max, step, unit } = f;
  const t = (en: string, zh: string) => (lang ? zh : en);

  if (min === 0 && max === 1 && step === 1) {
    return (
      <div className="field" data-field={f.key}>
        <label className="row field-switch">
          <span>{label}</span>
          <input
            aria-label={label}
            type="checkbox"
            checked={!!value}
            onChange={(e) => set(f.key, +e.target.checked)}
          />
        </label>
      </div>
    );
  }
  const bounds = min + " – " + max + " " + unit;
  const delta = step + " " + unit;
  const limits = bounds + t(" · step ", " · 步长 ") + delta;
  function issue(raw: string) {
    if (!raw.trim() || !Number.isFinite(+raw))
      return t("Enter a number.", "请填写数字。");
    if (+raw < min || +raw > max) return t("Outside range.", "超出范围。");
    const n = (+raw - min) / step;
    if (Math.abs(n - Math.round(n)) > 1e-6)
      return t("Step mismatch.", "不符合步长。");
  }
  const raw = draft ?? rejected;
  const error = raw !== undefined ? issue(raw) : undefined;
  function apply(v: number) {
    reject(undefined);
    edit(undefined);
    set(f.key, v);
  }
  function commit() {
    if (draft === undefined) return;
    // Reject invalid entries rather than silently resetting the simulation
    // with a different, clamped or rounded number.
    if (issue(draft)) {
      reject(draft);
      edit(undefined);
    } else apply(+draft);
  }
  const props = {
    min,
    max,
    step,
    "aria-label": label,
    "aria-describedby": help,
  };
  const nudge = (direction: -1 | 1) => {
    const Icon = direction === 1 ? Plus : Minus;
    const blocked = direction === 1 ? value >= max : value <= min;
    const title =
      direction === 1
        ? t("Increase " + label + " by " + delta, label + " 增加 " + delta)
        : t("Decrease " + label + " by " + delta, label + " 减少 " + delta);
    return (
      <button
        type="button"
        title={title}
        aria-label={title}
        aria-disabled={blocked}
        onClick={() => {
          if (!blocked) apply(value + direction * step);
        }}
      >
        <Icon />
      </button>
    );
  };
  return (
    <div className="field" data-field={f.key}>
      <div className="row">
        <span>{label}</span>
        <label>
          <input
            {...props}
            type="number"
            inputMode={min < 0 ? undefined : "decimal"}
            enterKeyHint="done"
            aria-invalid={!!error && draft !== undefined}
            title={limits}
            value={draft ?? value}
            onChange={(e) => {
              reject(undefined);
              edit(e.target.value);
            }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                reject(undefined);
                edit(undefined);
              }
            }}
          />
          {unit}
        </label>
      </div>
      <div className="field-adjust">
        {nudge(-1)}
        <input
          {...props}
          type="range"
          title={limits}
          aria-valuetext={value + " " + unit}
          value={value}
          style={{
            backgroundSize:
              (100 * (value - min)) / (max - min) + "% 5px, 100% 5px",
          }}
          onChange={(e) => apply(+e.target.value)}
        />
        {nudge(1)}
      </div>
      <div
        id={help}
        className={error ? "field-limits field-error" : "field-limits"}
        role="status"
      >
        {error && (
          <>
            {error}
            {draft === undefined && t(" Value unchanged.", "已保留原值。")}{" "}
          </>
        )}
        {limits}
      </div>
    </div>
  );
}
