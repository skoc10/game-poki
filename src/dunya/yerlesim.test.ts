import { describe, expect, it } from "vitest";
import { ALAN_YARICAPI, Arazi, BASLANGIC, SU_SEVIYESI, yolUzakligi } from "./arazi";
import { EngelIzgarasi } from "./carpisma";
import { bitkiOrnekleri } from "./bitkiOrtusu";
import { dekorAlanindaMi } from "./dekorDuzeni";
import { BITKI_MODELLERI } from "../veri/modeller";
import {
  AGAC_TASMASI,
  ENGEL_YARICAPI,
  KAYA_TASMASI,
  NILUFER_DERINLIGI,
  OT_TASMASI,
  yerlesimUret,
  type BitkiTuru,
} from "./yerlesim";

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
    expect(say("cicek")).toBeGreaterThan(150);
    expect(say("ot")).toBeGreaterThan(200);
    expect(say("mantar")).toBeGreaterThan(30);
    expect(say("kutuk")).toBeGreaterThan(8);
    expect(say("nilufer")).toBeGreaterThan(20);
  });

  it("nilüferler dışında hiçbir şeyi suya, hiçbir şeyi meydana ya da alanın çok dışına koymaz", () => {
    const tasma: Record<BitkiTuru, number> = {
      cam: AGAC_TASMASI,
      mese: AGAC_TASMASI,
      kaya: KAYA_TASMASI,
      cali: KAYA_TASMASI,
      cicek: OT_TASMASI,
      ot: OT_TASMASI,
      mantar: OT_TASMASI,
      kutuk: 0,
      nilufer: 0,
    };
    for (const yer of yerlesimler) {
      expect(Math.hypot(yer.x - BASLANGIC.x, yer.z - BASLANGIC.z)).toBeGreaterThanOrEqual(7);
      expect(Math.hypot(yer.x, yer.z)).toBeLessThanOrEqual(ALAN_YARICAPI + tasma[yer.tur]);
      if (yer.tur === "nilufer") {
        const derinlik = arazi.suDerinligi(yer.x, yer.z);
        expect(derinlik).toBeGreaterThanOrEqual(NILUFER_DERINLIGI.enAz);
        expect(derinlik).toBeLessThanOrEqual(NILUFER_DERINLIGI.enCok);
        expect(yer.y).toBeGreaterThan(SU_SEVIYESI);
      } else {
        expect(arazi.yukseklik(yer.x, yer.z)).toBeGreaterThan(SU_SEVIYESI);
        // Yere basar: ne havada ne de fazla gömülü.
        expect(yer.y).toBeLessThanOrEqual(arazi.yukseklik(yer.x, yer.z));
        expect(yer.y).toBeGreaterThan(arazi.yukseklik(yer.x, yer.z) - 1);
      }
    }
  });

  it("süslere ayrılmış bölgelere bir şey serpmez", () => {
    for (const yer of yerlesimler) expect(dekorAlanindaMi(yer.x, yer.z)).toBe(false);
  });

  it("her yerleşime türünün modellerinden birini verir", () => {
    const ornekler = bitkiOrnekleri(yerlesimler);
    expect(ornekler).toHaveLength(yerlesimler.length);
    const kullanilanlar = new Set<string>();
    yerlesimler.forEach((yer, i) => {
      const ornek = ornekler[i]!;
      expect(yer.cesit).toBeGreaterThanOrEqual(0);
      expect(yer.cesit).toBeLessThan(1);
      expect(BITKI_MODELLERI[yer.tur]).toContain(ornek.model);
      expect(ornek.ton).toBeGreaterThan(0.85);
      expect(ornek.ton).toBeLessThan(1.15);
      expect(ornek.dikeyOlcek).toBeGreaterThan(0.7);
      expect(ornek.dikeyOlcek).toBeLessThan(1.3);
      kullanilanlar.add(ornek.model);
    });
    // Hiçbir model boşuna indirilmez: her biri dünyada en az bir kez görünür.
    for (const modeller of Object.values(BITKI_MODELLERI)) {
      for (const model of modeller) expect(kullanilanlar, model).toContain(model);
    }
  });

  it("kütükleri ağaçların ve kayaların dibine koymaz", () => {
    const engeller = yerlesimler.filter((yer) => ENGEL_YARICAPI[yer.tur] > 0 && yer.tur !== "kutuk");
    for (const kutuk of yerlesimler.filter((yer) => yer.tur === "kutuk")) {
      for (const engel of engeller) {
        expect(Math.hypot(engel.x - kutuk.x, engel.z - kutuk.z)).toBeGreaterThan(1.8);
      }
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
