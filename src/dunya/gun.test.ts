import { describe, expect, it } from "vitest";
import { GUN_SURESI, gunHesapla } from "./gun";

const anlar = Array.from({ length: 3840 }, (_, i) => (i / 3840) * GUN_SURESI);

describe("gün döngüsü", () => {
  it("oyun gündüz başlar, akşam olur, gece gelir ve yeniden sabah olur", () => {
    expect(gunHesapla(0).gece).toBe(0);
    expect(gunHesapla(0).isikSiddeti).toBeGreaterThan(0.6);
    expect(Math.max(...anlar.map((an) => gunHesapla(an).gece))).toBe(1);
    expect(Math.max(...anlar.map((an) => gunHesapla(an).kizillik))).toBeGreaterThan(0.8);
    expect(gunHesapla(GUN_SURESI).gunes[0]).toBeCloseTo(gunHesapla(0).gunes[0], 5);
  });

  it("gündüz geceden uzundur ve gece de çevre görünür", () => {
    const geceler = anlar.filter((an) => gunHesapla(an).gece > 0.5).length / anlar.length;
    expect(geceler).toBeLessThan(0.36);
    for (const an of anlar) {
      const { gokSiddeti, isikSiddeti } = gunHesapla(an);
      expect(gokSiddeti).toBeGreaterThan(0.4);
      expect(isikSiddeti).toBeGreaterThanOrEqual(0);
    }
  });

  it("ışık ve renkler bir andan ötekine sıçramaz", () => {
    let onceki = gunHesapla(anlar.at(-1)! - GUN_SURESI);
    for (const an of anlar) {
      const simdi = gunHesapla(an);
      expect(Math.abs(simdi.isikSiddeti - onceki.isikSiddeti)).toBeLessThan(0.05);
      for (let i = 0; i < 3; i++) {
        expect(Math.abs(simdi.ufuk[i]! - onceki.ufuk[i]!)).toBeLessThan(0.05);
        expect(Math.abs(simdi.tepe[i]! - onceki.tepe[i]!)).toBeLessThan(0.05);
      }
      // Işığın kaynağı güneşten aya ancak ikisi de sönükken geçer.
      const donus = Math.hypot(...simdi.isikYonu.map((d, i) => d - onceki.isikYonu[i]!));
      if (donus > 0.05) expect(simdi.isikSiddeti + onceki.isikSiddeti).toBeLessThan(0.05);
      onceki = simdi;
    }
  });
});
