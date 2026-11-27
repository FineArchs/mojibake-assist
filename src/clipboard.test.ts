import { describe, expect, it } from "vitest";
import { createPanelStore } from "./store";

describe("clipboard selection safety", () => {
  it("rejects a stale DOM range without changing bytes or history", () => {
    const store = createPanelStore();
    store.update("hex", "41 FF", [5, 5]);
    expect(store.pasteBytes("sjis", [3, 3], Uint8Array.of(0x42))).toBe(false);
    expect(store.copyTextBytes("sjis", [0, 3])).toBeUndefined();
    expect(store.binary.value.value).toBe("41 FF");
    store.editHistory("undo");
    expect(store.binary.value.value).toBe("");
  });

  it("rejects invalid ranges for every panel and keeps valid marker paste working", () => {
    const store = createPanelStore();
    store.update("hex", "41 FF", [5, 5]);
    for (const id of ["sjis", "utf8", "hex"] as const) {
      for (const range of [[-1, 0], [1, 0], [0, 999], [NaN, 0]] as [number, number][]) {
        expect(store.pasteBytes(id, range, Uint8Array.of(0x42))).toBe(false);
      }
    }
    expect(store.pasteBytes("sjis", [1, 2], Uint8Array.of(0x82, 0xa0))).toBe(true);
    expect(store.binary.value.value).toBe("41 82 A0");
  });
});
