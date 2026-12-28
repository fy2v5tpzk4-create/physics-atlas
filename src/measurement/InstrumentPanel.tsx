import { useState } from "react";
import type { Id, Values } from "../core/types";
import {
  defaultInstrument,
  measure,
  probes,
  uncertainty,
  validInstrument,
  type Instrument,
} from "./noise";
import "./instrument.css";

type Props = {
  id: Id;
  lang: 0 | 1;
  instrument?: Instrument;
  change: (i?: Instrument) => void;
  index: number;
  locked?: boolean;
  value: Values;
};

function Settings({
  id,
  lang,
  instrument: i,
  change,
  unit,
}: Pick<Props, "id" | "lang" | "change"> & {
  instrument: Instrument;
  unit: string;
}) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const [draft, setDraft] = useState(i);
  const dirty = JSON.stringify(i) !== JSON.stringify(draft);
  const valid = validInstrument(draft, id);
  const fields = {
    range: t("Range ±", "量程 ±"),
    resolution: t("Resolution q", "分辨率 q"),
    zero: t("Zero offset", "零点偏差"),
    noise: t("Uniform noise ±a", "均匀噪声 ±a"),
    seed: t("Random seed", "随机种子"),
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) change(draft);
      }}
    >
      <div className="probe-grid">
        <label>
          {t("Measured quantity", "观测量")}
          <select
            value={draft.key}
            onChange={(e) =>
              setDraft({
                ...defaultInstrument(id, e.currentTarget.value),
                seed: draft.seed,
              })
            }
          >
            {probes(id).map((m) => (
              <option key={m.key} value={m.key}>
                {m.label[lang]}
              </option>
            ))}
          </select>
        </label>
        {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
          <label key={k}>
            {fields[k]}{" "}
            {k !== "seed" &&
              (draft.key === i.key
                ? unit
                : probes(id).find((m) => m.key === draft.key)?.unit)}
            <input
              type="number"
              value={Number.isFinite(draft[k]) ? draft[k] : ""}
              step={k === "seed" ? 1 : "any"}
              onChange={(e) =>
                setDraft({ ...draft, [k]: e.currentTarget.valueAsNumber })
              }
            />
          </label>
        ))}
      </div>
      <div className="probe-actions">
        <button type="submit" className="primary" disabled={!valid || !dirty}>
          {t("Apply settings", "应用设置")}
        </button>
        <button
          type="button"
          disabled={draft.zero === 0}
          onClick={() => setDraft({ ...draft, zero: 0 })}
        >
          {t("Set offset to zero", "校零")}
        </button>
        {dirty && (
          <button type="button" onClick={() => setDraft(i)}>
            {t("Undo edits", "撤销修改")}
          </button>
        )}
      </div>
      {dirty && (
        <p role="status">
          {valid
            ? t(
                "Apply to update the probe. Until then the current settings stay active.",
                "请应用设置，生效前仍使用当前仪器配置。",
              )
            : t(
                "Enter all values. Use 10⁻⁹ ≤ q ≤ range ≤ 10⁹ and range/q ≤ 10⁸. Keep |offset| and noise amplitude (≥0) within range. Use an integer seed from 0 to 4294967295.",
                "请填全数值。需 10⁻⁹ ≤ q ≤ 量程 ≤ 10⁹ 且量程/q ≤ 10⁸。偏差绝对值与噪声幅度（≥0）不超过量程。种子为 0 至 4294967295 的整数。",
              )}
        </p>
      )}
    </form>
  );
}

export function InstrumentPanel({
  id,
  lang,
  instrument: i,
  change,
  index,
  value,
  locked = index > 0,
}: Props) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const metric = i && probes(id).find((m) => m.key === i.key);
  const model = i ? value[i.key] : NaN;
  const measured = i ? measure(i, model, index) : NaN;
  const unit = metric?.unit ?? "";
  return (
    <div className="probe">
      <details>
        <summary>
          {t("Manual measurement", "手动测量")} ·{" "}
          {i
            ? t("Simulated probe", "模拟仪器")
            : t("No added error", "无附加误差")}
        </summary>
        <p>
          {t(
            "Automatic sampling keeps the original model values. The probe adds a separate column to manual records only.",
            "自动采样保留原模型数值。启用模拟仪器后，手动记录会新增一列读数。",
          )}
        </p>
        {id === "density" && (
          <p>
            {t(
              "This probe samples the model mass or volume directly. The balance and cylinder retain their own settings.",
              "此仪器直接测量模型中的质量或体积。天平和量筒仍按各自的设置读数。",
            )}
          </p>
        )}
        {locked ? (
          <p>
            {t(
              "Settings are locked for this set. Save it and start a new set to change them.",
              "本组已有手动记录，设置已锁定。保存后可新建一组再调整。",
            )}
          </p>
        ) : (
          <button
            type="button"
            aria-pressed={!!i}
            onClick={() => change(i ? undefined : defaultInstrument(id))}
          >
            {i
              ? t("Disable probe", "关闭模拟仪器")
              : t("Enable probe", "启用模拟仪器")}
          </button>
        )}
        {i && (
          <>
            {!locked && (
              <Settings
                key={JSON.stringify(i)}
                id={id}
                lang={lang}
                instrument={i}
                change={change}
                unit={unit}
              />
            )}
            <p>
              {t("In use", "当前生效")} · {metric?.label[lang]} ({unit || "1"})
              · {t("Range", "量程")} ±{i.range} · q = {i.resolution} ·{" "}
              {t("Offset", "零偏")} {i.zero} · a = {i.noise} ·{" "}
              {t("Seed", "种子")} {i.seed}
            </p>
            <p>
              {t(
                "Add the known offset and uniform noise in [−a, a], then round to the nearest division q. The same seed and manual sample number reproduce the noise. Numerical model errors are separate.",
                "先加固定零偏和 [−a, a] 内的均匀噪声，再按分辨率 q 就近舍入。相同种子和手动记录序号复现相同噪声。此过程与模型数值误差分开。",
              )}
            </p>
            <p>
              {t(
                "Standard uncertainty u assumes independent uniform noise and rounding errors. u² = a²/3 + q²/12. This excludes the known offset and may overestimate repeat spread for a steady input. Choose the probe reading on Y to see ±u bars.",
                "标准不确定度 u 假设噪声与舍入误差独立且均匀分布，u² = a²/3 + q²/12。它不含已知零偏，对稳定信号可能高估重复读数的波动。纵轴选仪器读数可见 ±u 误差棒。",
              )}
            </p>
          </>
        )}
      </details>
      {i && (
        <div className="probe-live">
          <b>{metric?.label[lang]}</b>
          <span>
            {t("Model", "模型值")}{" "}
            {Number.isFinite(model) ? +model.toPrecision(10) : "—"} {unit}
          </span>
          <span>
            {t("Next reading", "下次读数")} #{index + 1}{" "}
            <b>{Number.isFinite(measured) ? measured : "—"}</b> {unit}
          </span>
          <span>
            u ≈ {+uncertainty(i).toPrecision(4)} {unit}
          </span>
          {!Number.isFinite(measured) && (
            <strong>
              {Number.isFinite(model)
                ? t(
                    "Out of range. Change the signal or increase the range before recording.",
                    "超量程。请调整被测信号或增大量程后再记录。",
                  )
                : t(
                    "No model value here. Check your setup or choose a different quantity.",
                    "此处无有效模型值。请检查实验条件或另选观测量。",
                  )}
            </strong>
          )}
        </div>
      )}
    </div>
  );
}
