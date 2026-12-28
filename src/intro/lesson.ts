import { messages, Part } from "../modules/builder/network";
import { inspect, circuit, type Session, type Prediction } from "./session";
import type { Pair } from "../core/types";

export const question: Pair = [
  "Two lamps are in parallel. What happens to lamp 2 when you unplug lamp 1?",
  "两灯并联，拔下灯 1 后，灯 2 会怎样？",
];
export const predictions: Record<Prediction, Pair> = {
  out: ["Goes out", "熄灭"],
  same: ["Stays just as bright", "亮度不变"],
  change: ["Stays on, brightness changes", "仍亮，但亮度改变"],
  unsure: ["I’m not sure yet", "暂时不确定"],
};
export const limits: Pair = [
  "Each lamp has a fixed resistance of 12 Ω. Ideal DC supply, wires and meters. Glow indicates power qualitatively. No added noise.",
  "灯泡各按 12 Ω 定值电阻处理。电源、导线与电表均理想。亮度仅定性表示功率，读数未加噪声。",
];
export function instruction(s: Session, lang: 0 | 1) {
  const t = (en: string, zh: string) => (lang ? zh : en);
  const n = s.captures.length;
  const b = s.board;
  const { problem, inferred, reading } = inspect(b);
  const issue = (text: string) => ({ text, action: "repair" as const });
  const wire = (text: string) => ({ text, action: "wire" as const });
  if (problem === "short")
    return issue(
      t(
        "A wire path connects + straight to −. Remove one wire from this short circuit.",
        "导线让电源正负极直接相连，造成短路。请拆下一条直通的线。",
      ),
    );
  if (problem === "currentMeter")
    return issue(
      t(
        "The low resistance of the ammeter shorts the supply. Tap the A meter to reconsider its position.",
        "电流表内阻极小，现在让电源短路了。点 A 表，检查它的位置。",
      ),
    );
  if (b.across === Part.Ammeter)
    return issue(
      t(
        "This ammeter gives current a path around the load. Tap A to revise its connection.",
        "这里的电流表给电流提供了绕过负载的通路。点 A 表，检查接法。",
      ),
    );
  if (b.inline === Part.Voltmeter)
    return issue(
      t(
        "A voltmeter has very high resistance. Here it breaks the path through lamp 2. Tap V to revise its connection.",
        "电压表内阻极大，放在这里会切断灯 2 的电流通路。点 V 表，检查接法。",
      ),
    );
  if (problem === "bypass")
    return issue(
      t(
        "Both ends of lamp 2 lead back to −. Remove the wire that directly returns lamp 1 to −.",
        "灯 2 的两端都接到了负极。拆下灯 1 直接回负极的线。",
      ),
    );
  if (problem && problem !== "floating" && problem !== "voltageMeter")
    return issue(messages[problem][lang]);
  if (circuit(n) === "parallel") {
    if (b.join)
      return wire(
        t(
          "Separate the two branches by removing wire 2.",
          "拆下 2 号线，让两条支路分开。",
        ),
      );
    if (!b.returnWire)
      return wire(
        t(
          "Tap gap 1 to connect lamp 1 to the negative terminal.",
          "点 1 号断口，把灯 1 接回负极。",
        ),
      );
    if (!b.feed)
      return wire(
        t(
          "Give the lamp 2 branch its own connection to + at gap 3.",
          "点 3 号断口，给灯 2 支路单独接上正极。",
        ),
      );
  } else {
    if (b.returnWire)
      return wire(
        t(
          "To make one path, remove wire 1, the direct return from lamp 1.",
          "灯 1 已装回。要改成一条通路，先拆下直回负极的 1 号线。",
        ),
      );
    if (b.feed)
      return wire(
        t(
          "Disconnect the separate feed to lamp 2 at gap 3.",
          "拆下 3 号线，断开灯 2 支路单独的供电。",
        ),
      );
    if (!b.join)
      return wire(
        t(
          "Link the two lamps end to end at gap 2.",
          "点 2 号断口，把两盏灯首尾相连。",
        ),
      );
  }
  if (!b.inline || !b.across)
    return wire(
      !b.inline
        ? t(
            "Choose a ＋ socket for the meter that measures current through lamp 2.",
            "点一个 ＋ 表位，接入测量灯 2 电流的表。",
          )
        : t(
            "Use the empty socket to measure the voltage across lamp 2.",
            "用剩下的表位测量灯 2 两端的电压。",
          ),
    );
  if (!reading || inferred !== circuit(n))
    return issue(
      t("Check the open paths in your circuit.", "检查电路中未接通的部分。"),
    );
  if (n % 2 === 1 && !b.removed)
    return { action: "remove", text: t("Unplug lamp 1", "拔下灯 1") };
  return {
    action: "record",
    text: b.removed
      ? t("Record with lamp 1 out", "记录拔下后的读数")
      : t("Record with both lamps in", "记录两灯接入时的读数"),
  };
}
