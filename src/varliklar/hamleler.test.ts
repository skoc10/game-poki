import { describe, expect, it } from "vitest";
import { YAREN_TURLERI } from "../veri/yarenler";
import { HAMLELER, hamlePozu, hamleSuresi, yakinHamleler, type HamleTuru } from "./hamleler";

const TURLER = Object.keys(HAMLELER) as HamleTuru[];

describe("dövüş hamleleri", () => {
  it("anahtar pozlar sıralıdır ve darbe anı bir vuruş pozuna denk gelir", () => {
    for (const tur of TURLER) {
      const { anahtarlar, darbe } = HAMLELER[tur];
      expect(anahtarlar[0]!.t).toBe(0);
      expect(anahtarlar.at(-1)!.t).toBe(1);
      for (let i = 1; i < anahtarlar.length; i++) expect(anahtarlar[i]!.t, tur).toBeGreaterThan(anahtarlar[i - 1]!.t);
      expect(darbe, tur).toBeGreaterThan(0.3);
      expect(darbe, tur).toBeLessThan(0.7);
    }
  });

  it("yakın hamlelerde yaren önce gerilir, darbe anında rakibe en çok yaklaşır", () => {
    for (const tur of ["atil", "pence", "ezme", "dalis", "isir"] as const) {
      const darbede = hamlePozu(tur, HAMLELER[tur].darbe).ileri;
      expect(darbede, tur).toBeGreaterThan(0.8);
      for (let t = 0; t <= 1; t += 0.05) expect(hamlePozu(tur, t).ileri, tur).toBeLessThanOrEqual(darbede + 1e-6);
    }
  });

  it("hamle bitince yaren duruşuna döner", () => {
    for (const tur of TURLER) {
      const son = hamlePozu(tur, 1);
      expect(son.ileri).toBeCloseTo(0);
      expect(son.yukari).toBeCloseTo(0);
      expect(son.egim).toBeCloseTo(0);
      // Tam tur atanlar başladığı yöne bakar.
      expect(Math.cos(son.donus)).toBeCloseTo(1);
    }
  });

  it("poz kare kare sıçramaz", () => {
    for (const tur of TURLER) {
      let onceki = hamlePozu(tur, 0);
      for (let t = 0.005; t <= 1; t += 0.005) {
        const simdiki = hamlePozu(tur, t);
        expect(Math.abs(simdiki.ileri - onceki.ileri), `${tur} ${t}`).toBeLessThan(0.3);
        expect(Math.abs(simdiki.egim - onceki.egim), `${tur} ${t}`).toBeLessThan(0.3);
        onceki = simdiki;
      }
    }
  });

  it("iri yaren daha ağır hareket eder", () => {
    expect(hamleSuresi("pence", 3)).toBeGreaterThan(hamleSuresi("pence", 0.5) * 1.3);
  });

  it("her türün bedenine uyan birden fazla hamlesi vardır", () => {
    for (const tur of Object.values(YAREN_TURLERI)) {
      const hamleler = yakinHamleler(tur.gorunum, tur.yasam === "hava");
      expect(new Set(hamleler).size, tur.ad).toBeGreaterThan(1);
      if (hamleler.includes("pence")) expect(tur.gorunum.eklemler.onSag, tur.ad).toBeDefined();
      if (hamleler.includes("dalis")) expect(tur.yasam, tur.ad).toBe("hava");
    }
  });
});
