import { describe, expect, it } from "vitest";
import { TEMEL_VURUS_GUCU, dovusHizi, hasarHesapla, siyrilmaOlasiligi, vurusAraligi } from "./hasar";

describe("hasar", () => {
  it("Saldırı arttıkça artar, Savunma arttıkça azalır", () => {
    const taban = hasarHesapla({ guc: 15, saldiri: 10, savunma: 10 });
    expect(taban).toBe(15);
    expect(hasarHesapla({ guc: 15, saldiri: 14, savunma: 10 })).toBeGreaterThan(taban);
    expect(hasarHesapla({ guc: 15, saldiri: 10, savunma: 14 })).toBeLessThan(taban);
  });

  it("element çarpanı hasara yansır", () => {
    expect(hasarHesapla({ guc: 20, saldiri: 10, savunma: 10, carpan: 1.5 })).toBe(30);
    expect(hasarHesapla({ guc: 20, saldiri: 10, savunma: 10, carpan: 0.67 })).toBe(13);
  });

  it("rastgelelik hasarı yüzde ondan fazla oynatmaz", () => {
    expect(hasarHesapla({ guc: 100, saldiri: 10, savunma: 10, oynaklik: 0 })).toBe(90);
    expect(hasarHesapla({ guc: 100, saldiri: 10, savunma: 10, oynaklik: 1 })).toBe(110);
  });

  it("en az 1 hasar verir", () => {
    expect(hasarHesapla({ guc: TEMEL_VURUS_GUCU, saldiri: 1, savunma: 500 })).toBe(1);
    expect(hasarHesapla({ guc: 5, saldiri: 5, savunma: 0 })).toBeGreaterThan(0);
  });

  it("hızlı yaren daha sık vurur ve daha hızlı koşar", () => {
    expect(vurusAraligi(13)).toBeLessThan(vurusAraligi(5));
    expect(vurusAraligi(1000)).toBe(0.8);
    expect(vurusAraligi(0)).toBe(1.6);
    expect(dovusHizi(13)).toBeGreaterThan(dovusHizi(5));
  });

  it("hızlı yaren daha sık sıyrılır ama hiçbiri her vuruştan kaçamaz", () => {
    expect(siyrilmaOlasiligi(20, 5)).toBeGreaterThan(siyrilmaOlasiligi(5, 20));
    expect(siyrilmaOlasiligi(100, 1)).toBeLessThanOrEqual(0.2);
    expect(siyrilmaOlasiligi(1, 100)).toBeGreaterThan(0);
  });
});
