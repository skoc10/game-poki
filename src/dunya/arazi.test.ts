import { describe, expect, it } from "vitest";
import {
  ALAN_YARICAPI,
  ARAZI_BOYUTU,
  Arazi,
  BASLANGIC,
  GOL,
  HUCRE_BOYU,
  HUCRE_SAYISI,
  KAPI_ONU,
  SU_SEVIYESI,
  hamYukseklik,
  yolUzakligi,
} from "./arazi";

const arazi = new Arazi();

describe("arazi", () => {
  it("ızgara köşelerinde ham yükseklikle aynıdır", () => {
    for (const [ix, iz] of [
      [0, 0],
      [70, 70],
      [33, 101],
      [HUCRE_SAYISI, HUCRE_SAYISI],
    ] as const) {
      const x = Arazi.koseKonumu(ix);
      const z = Arazi.koseKonumu(iz);
      expect(arazi.kose(ix, iz)).toBeCloseTo(hamYukseklik(x, z), 4);
    }
    // Köşenin tam üstünde örneklemek de aynı değeri verir.
    expect(arazi.yukseklik(Arazi.koseKonumu(33), Arazi.koseKonumu(101))).toBeCloseTo(arazi.kose(33, 101), 4);
  });

  it("hücre içinde ham yüksekliğe yakındır", () => {
    let enBuyukFark = 0;
    for (let i = 0; i < 400; i++) {
      const x = ((i * 37.7) % 180) - 90;
      const z = ((i * 91.3) % 180) - 90;
      enBuyukFark = Math.max(enBuyukFark, Math.abs(arazi.yukseklik(x, z) - hamYukseklik(x, z)));
    }
    expect(enBuyukFark).toBeLessThan(0.15);
  });

  it("hücre köşegeninin iki yanında yükseklik süreklidir", () => {
    const x = Arazi.koseKonumu(52) + HUCRE_BOYU * 0.4;
    const z = Arazi.koseKonumu(88) + HUCRE_BOYU * 0.4;
    const ust = arazi.yukseklik(x + 1e-4, z - 1e-4);
    const alt = arazi.yukseklik(x - 1e-4, z + 1e-4);
    expect(Math.abs(ust - alt)).toBeLessThan(0.01);
  });

  it("başlangıç meydanı düz ve kurudur", () => {
    expect(arazi.yukseklik(BASLANGIC.x, BASLANGIC.z)).toBeCloseTo(3, 1);
    expect(arazi.egim(BASLANGIC.x, BASLANGIC.z)).toBeLessThan(0.05);
    expect(arazi.egim(BASLANGIC.x + 6, BASLANGIC.z - 5)).toBeLessThan(0.05);
    expect(arazi.suDerinligi(BASLANGIC.x, BASLANGIC.z)).toBe(0);
  });

  it("gölün ortası derin sudur, kıyısı kurudur", () => {
    expect(arazi.suDerinligi(GOL.x, GOL.z)).toBeGreaterThan(1.5);
    expect(arazi.yukseklik(GOL.x, GOL.z)).toBeLessThan(SU_SEVIYESI);
    expect(arazi.suDerinligi(GOL.x - GOL.r * 1.4, GOL.z)).toBeLessThan(arazi.suDerinligi(GOL.x, GOL.z));
  });

  it("alanın dışında sınır tepeleri yükselir", () => {
    for (let aci = 0; aci < Math.PI * 2; aci += Math.PI / 6) {
      const uzak = ALAN_YARICAPI + 30;
      expect(arazi.yukseklik(Math.cos(aci) * uzak, Math.sin(aci) * uzak)).toBeGreaterThan(10);
    }
  });

  it("ızgaranın dışındaki noktalar kenara sıkıştırılır", () => {
    const kenar = ARAZI_BOYUTU / 2;
    expect(Number.isFinite(arazi.yukseklik(kenar + 500, -kenar - 500))).toBe(true);
  });

  it("yollar kapının önünden çıkar", () => {
    expect(yolUzakligi(KAPI_ONU.x, KAPI_ONU.z)).toBeCloseTo(0);
    expect(yolUzakligi(25, -21)).toBeCloseTo(0);
    expect(yolUzakligi(-60, -60)).toBeGreaterThan(20);
    // Kapının önü de düzdür.
    expect(arazi.egim(KAPI_ONU.x, KAPI_ONU.z)).toBeLessThan(0.05);
  });
});
