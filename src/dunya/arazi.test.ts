import { describe, expect, it } from "vitest";
import {
  ALAN_YARICAPI,
  ARAZI_BOYUTU,
  Arazi,
  DUNYA_YARICAPI,
  KIYI_YARICAPI,
  KOY,
  YAYLA,
  kiyiUzakligi,
  BASLANGIC,
  GOL,
  HUCRE_BOYU,
  HUCRE_SAYISI,
  KAPI_ONU,
  SU_SEVIYESI,
  hamYukseklik,
  yolUzakligi,
} from "./arazi";

import { ADALAR, adaBul } from "./adalar";
import { YAYA_SINIRI } from "./hareket";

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

  it("Çayırova'nın çevresindeki sırt her yönden aşılabilir", () => {
    for (let aci = 0; aci < Math.PI * 2; aci += Math.PI / 12) {
      for (let uzak = ALAN_YARICAPI - 10; uzak < ALAN_YARICAPI + 80; uzak += 2) {
        const x = Math.cos(aci) * uzak;
        const z = Math.sin(aci) * uzak;
        // Koyun suyuna inen yön dışında sırt kurudur ve yürünecek kadar yatıktır.
        expect(arazi.egim(x, z), `${x},${z}`).toBeLessThan(YAYA_SINIRI.azamiTirmanma);
      }
    }
  });

  it("ada denizle çevrilidir", () => {
    for (let aci = 0; aci < Math.PI * 2; aci += Math.PI / 12) {
      const yonX = Math.cos(aci);
      const yonZ = Math.sin(aci);
      const kiyi = kiyiUzakligi(yonX, yonZ);
      // Kıyının epey içi karadır (koy dışında), açığı derin denizdir.
      expect(arazi.suDerinligi(yonX * (kiyi + 40), yonZ * (kiyi + 40))).toBeGreaterThan(3);
      expect(arazi.suDerinligi(yonX * DUNYA_YARICAPI, yonZ * DUNYA_YARICAPI)).toBeGreaterThan(3);
    }
    expect(KIYI_YARICAPI + 35).toBeLessThan(DUNYA_YARICAPI);
    expect(DUNYA_YARICAPI).toBeLessThan(ARAZI_BOYUTU / 2);
  });

  it("koy derin sudur, yayla yüksektir", () => {
    expect(arazi.suDerinligi(KOY.x, KOY.z)).toBeGreaterThan(3);
    expect(arazi.yukseklik(YAYLA.x, YAYLA.z)).toBeGreaterThan(14);
    // Koy Çayırova'ya taşmaz.
    expect(Math.hypot(KOY.x, KOY.z) - KOY.r * 1.15).toBeGreaterThan(ALAN_YARICAPI + 20);
  });

  it("uzak adalar açık denizde, dünyanın içinde ve yürünebilir karalardır", () => {
    for (const ada of ADALAR) {
      const uzaklik = Math.hypot(ada.x, ada.z);
      expect(uzaklik + ada.r * 1.3, ada.ad).toBeLessThan(DUNYA_YARICAPI);
      expect(adaBul(ada.x, ada.z)).toBe(ada);
      let kara = 0;
      let dik = 0;
      let toplam = 0;
      for (let dx = -ada.r; dx <= ada.r; dx += 4) {
        for (let dz = -ada.r; dz <= ada.r; dz += 4) {
          if (Math.hypot(dx, dz) > ada.r * 0.75) continue;
          toplam++;
          if (arazi.yukseklik(ada.x + dx, ada.z + dz) > SU_SEVIYESI + 0.3) kara++;
          if (arazi.egim(ada.x + dx, ada.z + dz) > YAYA_SINIRI.azamiTirmanma) dik++;
        }
      }
      expect(kara / toplam, ada.ad).toBeGreaterThan(0.8);
      expect(dik / toplam, ada.ad).toBeLessThan(0.12);
      // Ana ada ile arasında yürüyerek geçilemeyen derin su vardır.
      const oran = 345 / uzaklik;
      expect(arazi.suDerinligi(ada.x * oran, ada.z * oran), ada.ad).toBeGreaterThan(3);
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
