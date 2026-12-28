import { describe, it, expect } from "vitest";
import { Part } from "../src/modules/builder/network";
import {
  blank,
  inspect,
  capture,
  rowFor,
  changeBoard,
  decode,
  supplies,
  type Board,
  type Session,
} from "../src/intro/session";
const connected: Board = {
  ...blank().board,
  feed: true,
  returnWire: true,
  inline: Part.Ammeter,
  across: Part.Voltmeter,
};
const selected: Session = {
  ...blank(),
  prediction: "change",
  board: connected,
};
describe("First experiment | real B02 network", () => {
  for (const voltage of supplies)
    it("matches independent Kirchhoff checks at " + voltage + " V", () => {
      let s = changeBoard(selected, { voltage });
      for (let i = 0; i < 4; i++) {
        if (i === 2)
          s = changeBoard(s, { feed: false, returnWire: false, join: true });
        if (i % 2) s = changeBoard(s, { removed: true });
        s = capture(s);
        expect(s.captures).toHaveLength(i + 1);
        const row = rowFor(s.captures[i], i);
        const amps = [voltage / 12, voltage / 12, voltage / 24, 0][i];
        expect(row.current).toBeCloseTo(amps, 10);
        expect(row.volts).toBeCloseTo(12 * amps, 10);
        expect(row.supply * voltage).toBeCloseTo(
          row.power + 12 * row.first ** 2,
          10,
        );
        expect(decode(JSON.stringify(s))).toEqual(s);
      }
    });
  it("accepts only one closed rig per topology, across every lead and meter placement", () => {
    let pass = 0;
    for (let bits = 0; bits < 8; bits++)
      for (const inline of [0, 10, 11])
        for (const across of [0, 10, 11]) {
          if (inline && inline === across) continue;
          const board = {
            ...connected,
            inline,
            across,
            returnWire: !!(bits & 1),
            join: !!(bits & 2),
            feed: !!(bits & 4),
          };
          const { reading } = inspect(board);
          if (reading) pass++;
          expect(!!reading).toBe(
            inline === 10 && across === 11 && [2, 5].includes(bits),
          );
        }
    expect(pass).toBe(2);
  });
  it("rejects meter shorts, voltage in series, a shorted supply and wrong routes", () => {
    for (const patch of [
      { across: 10, inline: 0 },
      { inline: 11, across: 0 },
      { join: true },
      { returnWire: false },
      { returnWire: false, feed: false, join: true },
    ]) {
      const s = changeBoard(selected, patch);
      expect(capture(s)).toBe(s);
    }
    expect(inspect({ ...connected, inline: 0, across: 10 }).problem).toBe(
      "currentMeter",
    );
    expect(inspect({ ...connected, inline: 11, across: 0 }).problem).toBe(
      "voltageMeter",
    );
  });
  it("locks conditions and rejects rewritten or damaged drafts", () => {
    const s = capture(selected);
    expect(changeBoard(s, { voltage: 9, join: true })).toBe(s);
    for (const version of [
      { ...s, finished: true },
      { ...s, board: { ...s.board, voltage: 9 } },
      { ...s, captures: [{ ...connected, across: 0 }] },
      { ...s, captures: [{ ...connected, current: 44 }] },
    ])
      expect(() => decode(JSON.stringify(version))).toThrow();
  });
});
