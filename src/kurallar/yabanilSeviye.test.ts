import { describe, expect, it } from "vitest";
import { AZAMI_SEVIYE } from "./birey";
import { GENC_OLASILIGI, YASLI_OLASILIGI, seviyeFarkiYazisi, yabanilSeviye } from "./yabanilSeviye";

describe("yabanıl seviye", () => {
  it("çoğu yaren alanının seviye aralığında doğar", () => {
    for (const zar of [0, 0.3, 0.6, 0.999]) {
      const seviye = yabanilSeviye(10, 12, zar, 0.5);
      expect(seviye).toBeGreaterThanOrEqual(10);
      expect(seviye).toBeLessThanOrEqual(12);
    }
    expect(yabanilSeviye(10, 12, 0, 0.5)).toBe(10);
    expect(yabanilSeviye(10, 12, 0.999, 0.5)).toBe(12);
  });

  it("kimi yavrudur: aralığın 2–4 seviye altında doğar", () => {
    expect(yabanilSeviye(10, 10, 0, 0)).toBe(8);
    expect(yabanilSeviye(10, 10, 0, GENC_OLASILIGI - 0.001)).toBe(6);
  });

  it("kimi yaşlıdır: aralığın 3–7 seviye üstünde doğar", () => {
    expect(yabanilSeviye(10, 10, 0, 1 - YASLI_OLASILIGI)).toBe(13);
    expect(yabanilSeviye(10, 10, 0, 0.999)).toBe(17);
  });

  it("seviye 1'in altına inmez, azami seviyeyi aşmaz", () => {
    expect(yabanilSeviye(2, 2, 0, 0.17)).toBe(1);
    expect(yabanilSeviye(28, 30, 0.999, 0.999)).toBe(AZAMI_SEVIYE);
  });

  it("aynı alanda oyuncunun yareninden hem düşük hem yüksek seviyeliler çıkar", () => {
    const seviyeler = new Set<number>();
    for (let i = 0; i < 200; i++) seviyeler.add(yabanilSeviye(9, 11, (i * 0.37) % 1, (i * 0.61) % 1));
    expect(Math.min(...seviyeler)).toBeLessThan(9);
    expect(Math.max(...seviyeler)).toBeGreaterThan(11);
  });

  it("seviye farkını sözle anlatır", () => {
    expect(seviyeFarkiYazisi(7, 7)).toBe("Yoldaşınla aynı seviyede");
    expect(seviyeFarkiYazisi(9, 7)).toBe("Yoldaşından 2 seviye yüksek");
    expect(seviyeFarkiYazisi(14, 7)).toContain("çok güçlü");
    expect(seviyeFarkiYazisi(5, 7)).toBe("Yoldaşından 2 seviye düşük");
    expect(seviyeFarkiYazisi(1, 7)).toContain("kolay rakip");
  });
});
