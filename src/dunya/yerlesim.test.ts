import { describe, expect, it } from "vitest";
import { ALAN_YARICAPI, Arazi, BASLANGIC, SU_SEVIYESI, yolUzakligi } from "./arazi";
import { EngelIzgarasi } from "./carpisma";
import { AGAC_TASMASI, ENGEL_YARICAPI, KAYA_TASMASI, yerlesimUret } from "./yerlesim";

const arazi = new Arazi();
const yerlesimler = yerlesimUret(arazi);

describe("yerlesim", () => {
  it("her çalıştırmada aynı sonucu verir", () => {
    expect(yerlesimUret(arazi)).toEqual(yerlesimler);
  });

  it("her türden yeterince bitki ve kaya üretir", () => {
    const say = (tur: string): number => yerlesimler.filter((yer) => yer.tur === tur).length;
    expect(say("cam") + say("mese")).toBeGreaterThan(150);
    expect(say("cam")).toBeGreaterThan(10);
    expect(say("mese")).toBeGreaterThan(10);
    expect(say("kaya")).toBeGreaterThan(20);
    expect(say("cali")).toBeGreaterThan(30);
  });

  it("hiçbir şeyi suya, meydana ya da alanın çok dışına koymaz", () => {
    for (const yer of yerlesimler) {
      expect(arazi.yukseklik(yer.x, yer.z)).toBeGreaterThan(SU_SEVIYESI);
      expect(Math.hypot(yer.x - BASLANGIC.x, yer.z - BASLANGIC.z)).toBeGreaterThanOrEqual(7);
      const agac = yer.tur === "cam" || yer.tur === "mese";
      expect(Math.hypot(yer.x, yer.z)).toBeLessThanOrEqual(ALAN_YARICAPI + (agac ? AGAC_TASMASI : KAYA_TASMASI));
    }
  });

  it("sınır tepelerini ağaçlandırır", () => {
    const tepedekiler = yerlesimler.filter((yer) => Math.hypot(yer.x, yer.z) > ALAN_YARICAPI + KAYA_TASMASI);
    expect(tepedekiler.length).toBeGreaterThan(100);
    expect(tepedekiler.every((yer) => yer.tur === "cam" || yer.tur === "mese")).toBe(true);
  });

  it("yolları açık bırakır", () => {
    for (const yer of yerlesimler) {
      const r = ENGEL_YARICAPI[yer.tur] * yer.olcek;
      // Engelin kenarı ile yolun ortası arasında bir insan geçecek kadar yer kalır.
      if (r > 0) expect(yolUzakligi(yer.x, yer.z) - r).toBeGreaterThan(0.6);
    }
  });

  it("başlangıç noktası hiçbir engelle çakışmaz", () => {
    const engeller = new EngelIzgarasi();
    for (const yer of yerlesimler) {
      const r = ENGEL_YARICAPI[yer.tur] * yer.olcek;
      if (r > 0) engeller.ekle({ x: yer.x, z: yer.z, r });
    }
    expect(engeller.sayi).toBeGreaterThan(150);
    expect(engeller.carpiyorMu(BASLANGIC.x, BASLANGIC.z, 2)).toBe(false);
  });
});
