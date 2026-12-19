import { describe, expect, it } from "vitest";
import { Arazi, KAPI_ONU } from "./arazi";
import { EngelIzgarasi, parcaKutuyuKeserMi } from "./carpisma";
import { hareketCozumle } from "./hareket";
import {
  CATI_ALANI,
  DUVARLAR,
  EGITMEN_BASLANGIC,
  MINDERLER,
  MINDER_YARICAPI,
  ODA,
  odaEngelleri,
  odaninIcindeMi,
} from "./ustaOcagiDuzeni";

const EGITMEN_YARICAPI = 0.32;

function odaIzgarasi(): EngelIzgarasi {
  const izgara = new EngelIzgarasi();
  const { kutular, daireler } = odaEngelleri();
  for (const kutu of kutular) izgara.kutuEkle(kutu);
  for (const daire of daireler) izgara.ekle(daire);
  return izgara;
}

/** Eğitmeni küçük adımlarla hedefe doğru yürütür; vardığı yeri döndürür. */
function yuru(arazi: Arazi, izgara: EngelIzgarasi, x: number, z: number, hedefX: number, hedefZ: number) {
  let konum = { x, z };
  for (let i = 0; i < 600; i++) {
    const dx = hedefX - konum.x;
    const dz = hedefZ - konum.z;
    const uzaklik = Math.hypot(dx, dz);
    if (uzaklik < 0.05) break;
    const adim = Math.min(0.1, uzaklik);
    konum = hareketCozumle(
      arazi,
      izgara,
      konum.x,
      konum.z,
      konum.x + (dx / uzaklik) * adim,
      konum.z + (dz / uzaklik) * adim,
      EGITMEN_YARICAPI,
    );
  }
  return konum;
}

describe("Usta Ocağı düzeni", () => {
  const arazi = new Arazi();
  const izgara = odaIzgarasi();

  it("oda düz zemindedir", () => {
    const zemin = arazi.yukseklik(ODA.x, ODA.z);
    for (const [x, z] of [
      [ODA.yariEn, ODA.yariBoy],
      [-ODA.yariEn, ODA.yariBoy],
      [ODA.yariEn, -ODA.yariBoy],
      [-ODA.yariEn, -ODA.yariBoy],
      [0, -ODA.yariBoy - 2],
    ] as const) {
      expect(arazi.yukseklik(ODA.x + x, ODA.z + z)).toBeCloseTo(zemin, 2);
    }
  });

  it("eğitmen odanın içinde, engele değmeden başlar", () => {
    expect(odaninIcindeMi(EGITMEN_BASLANGIC.x, EGITMEN_BASLANGIC.z)).toBe(true);
    expect(izgara.carpiyorMu(EGITMEN_BASLANGIC.x, EGITMEN_BASLANGIC.z, EGITMEN_YARICAPI)).toBe(false);
  });

  it("kapıdan dışarı çıkılır", () => {
    const son = yuru(arazi, izgara, EGITMEN_BASLANGIC.x, EGITMEN_BASLANGIC.z, KAPI_ONU.x, KAPI_ONU.z);
    expect(odaninIcindeMi(son.x, son.z)).toBe(false);
    expect(Math.hypot(son.x - KAPI_ONU.x, son.z - KAPI_ONU.z)).toBeLessThan(0.1);
  });

  it("kapı eğitmenin geçeceği kadar geniştir", () => {
    expect(ODA.kapiYariGenisligi).toBeGreaterThan(EGITMEN_YARICAPI * 2);
    // Kapı boşluğunun kenarına yakın yürürken bile takılmaz.
    const kenar = ODA.kapiYariGenisligi - EGITMEN_YARICAPI - 0.02;
    const son = yuru(arazi, izgara, ODA.x + kenar, ODA.z - 3, ODA.x + kenar, ODA.z - 6);
    expect(son.z).toBeLessThan(ODA.z - 5.9);
  });

  it("duvarlardan dışarı çıkılmaz", () => {
    const hedefler = [
      [ODA.x + 9, ODA.z],
      [ODA.x - 9, ODA.z],
      [ODA.x + 3, ODA.z - 9],
      [ODA.x - 3, ODA.z - 9],
      [ODA.x + 3.5, ODA.z + 9],
    ] as const;
    for (const [hedefX, hedefZ] of hedefler) {
      const son = yuru(arazi, izgara, ODA.x + (hedefX > ODA.x ? 1.2 : -1.2), ODA.z - 1, hedefX, hedefZ);
      expect(odaninIcindeMi(son.x, son.z), `hedef ${hedefX}, ${hedefZ}`).toBe(true);
    }
  });

  it("dışarıdan duvarın içinden odaya girilmez", () => {
    const son = yuru(arazi, izgara, ODA.x + 9, ODA.z, ODA.x, ODA.z);
    expect(odaninIcindeMi(son.x, son.z)).toBe(false);
  });

  it("her minderin yanına tanışacak kadar yaklaşılır", () => {
    for (const minder of MINDERLER) {
      const son = yuru(arazi, izgara, EGITMEN_BASLANGIC.x, EGITMEN_BASLANGIC.z, minder.x, minder.z);
      const uzaklik = Math.hypot(son.x - minder.x, son.z - minder.z);
      expect(uzaklik).toBeGreaterThanOrEqual(MINDER_YARICAPI + EGITMEN_YARICAPI - 1e-6);
      expect(uzaklik).toBeLessThan(1.2);
    }
  });

  it("minderler birbirine ve duvarlara değmez", () => {
    for (const [i, a] of MINDERLER.entries()) {
      expect(odaninIcindeMi(a.x, a.z)).toBe(true);
      for (const b of MINDERLER.slice(i + 1)) {
        // Aralarından eğitmen geçebilmeli.
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(MINDER_YARICAPI * 2 + EGITMEN_YARICAPI * 2);
      }
    }
  });

  it("dört duvar odayı çevreler, çatı alanı hepsini örter", () => {
    for (const duvar of Object.values(DUVARLAR)) {
      const { kutu, normalX, normalZ } = duvar;
      // Duvarın merkezi, odanın merkezinden dışa bakan yöndedir.
      expect((kutu.x - ODA.x) * normalX + (kutu.z - ODA.z) * normalZ).toBeGreaterThan(0);
      expect(Math.abs(kutu.x - CATI_ALANI.x) + kutu.yariEn).toBeLessThanOrEqual(CATI_ALANI.yariEn);
      expect(Math.abs(kutu.z - CATI_ALANI.z) + kutu.yariBoy).toBeLessThanOrEqual(CATI_ALANI.yariBoy);
    }
  });

  it("içerideki oyuncuyla dışarıdaki kameranın arasına yalnızca aradaki duvar girer", () => {
    // Kamera güneyde, oyuncu odanın ortasında.
    const arada = (yon: keyof typeof DUVARLAR) =>
      parcaKutuyuKeserMi(ODA.x, ODA.z - 8, ODA.x, ODA.z, DUVARLAR[yon].kutu);
    expect(arada("guney")).toBe(true);
    expect(arada("kuzey")).toBe(false);
    expect(arada("dogu")).toBe(false);
    expect(arada("bati")).toBe(false);
  });
});
