import { describe, expect, it } from "vitest";
import { YAREN_TURLERI } from "../veri/yarenler";
import { onUzanim } from "./uzanim";

describe("yarenin öne uzanımı", () => {
  it("yarıçaptan kısa, ince uzantılar yüzünden de aşırı uzun olmaz", () => {
    for (const tur of Object.values(YAREN_TURLERI)) {
      for (const gorunum of [tur.gorunum, tur.alfa?.gorunum]) {
        if (!gorunum) continue;
        expect(onUzanim(gorunum), tur.ad).toBeGreaterThanOrEqual(gorunum.yaricap);
        expect(onUzanim(gorunum), tur.ad).toBeLessThanOrEqual(gorunum.yaricap * 2.3);
      }
    }
  });

  it("uzun burunlu yaren, aynı yarıçaptaki kısa olandan daha uzaktan dövüşür", () => {
    const uzun = YAREN_TURLERI.korpul.gorunum;
    const kisa = YAREN_TURLERI.carkil.gorunum;
    expect(onUzanim(uzun) - uzun.yaricap).toBeGreaterThan(onUzanim(kisa) - kisa.yaricap);
  });
});
