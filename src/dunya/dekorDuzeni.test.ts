import { describe, expect, it } from "vitest";
import { ALAN_YARICAPI, Arazi, BASLANGIC, KAPI_ONU, SU_SEVIYESI, yolUzakligi } from "./arazi";
import { EngelIzgarasi } from "./carpisma";
import {
  BOSTAN,
  DEKOR_ALANLARI,
  dekorAlanindaMi,
  dekorEngelleri,
  dekorOrnekleri,
  dekorParcalari,
} from "./dekorDuzeni";
import { CATI_ALANI, EGITMEN_BASLANGIC, ODA, odaEngelleri } from "./ustaOcagiDuzeni";

const arazi = new Arazi();
const parcalar = dekorParcalari();
const engeller = dekorEngelleri();

/** Evin ve süslerin engelleri bir arada. */
function izgara(): EngelIzgarasi {
  const sonuc = new EngelIzgarasi();
  const oda = odaEngelleri();
  for (const daire of [...oda.daireler, ...engeller.daireler]) sonuc.ekle(daire);
  for (const kutu of [...oda.kutular, ...engeller.kutular]) sonuc.kutuEkle(kutu);
  return sonuc;
}

describe("dekor düzeni", () => {
  it("her yerden süs var: avlu, bostan, kamp, eski taşlar, tezgâh", () => {
    const say = (model: string): number => parcalar.filter((parca) => parca.model === model).length;
    expect(say("fener")).toBe(3);
    expect(say("cesme")).toBe(1);
    expect(say("cit")).toBe(9);
    expect(say("cadir")).toBe(1);
    expect(say("dikilitas")).toBe(5);
    expect(say("tezgahYesil") + say("tezgahKirmizi")).toBe(2);
  });

  it("her parça ya meydanda ya da kendine ayrılmış bir bölgededir", () => {
    // Meydana ve süs bölgelerine ağaç, kaya, çiçek serpilmez; böylece süsler hiçbir şeyle iç içe geçmez.
    for (const parca of parcalar) {
      const meydanda = Math.hypot(parca.x - BASLANGIC.x, parca.z - BASLANGIC.z) < 7;
      expect(meydanda || dekorAlanindaMi(parca.x, parca.z), `${parca.model} (${parca.x}, ${parca.z})`).toBe(true);
    }
  });

  it("bölgeler oynanabilir alanın içindedir", () => {
    for (const alan of DEKOR_ALANLARI) {
      expect(Math.hypot(alan.x, alan.z) + alan.r, alan.ad).toBeLessThan(ALAN_YARICAPI);
    }
    expect(dekorAlanindaMi(0, -10.8)).toBe(true);
    expect(dekorAlanindaMi(40, 60)).toBe(false);
    expect(dekorAlanindaMi(40, 60, 100)).toBe(true);
  });

  it("karadaki parçalar düzlükte, sudakiler suda durur", () => {
    for (const parca of parcalar) {
      const ad = `${parca.model} (${parca.x}, ${parca.z})`;
      if (parca.suda) {
        expect(arazi.suDerinligi(parca.x, parca.z), ad).toBeGreaterThan(0.3);
      } else {
        expect(arazi.yukseklik(parca.x, parca.z), ad).toBeGreaterThan(SU_SEVIYESI + 0.5);
        expect(arazi.egim(parca.x, parca.z), ad).toBeLessThan(0.25);
      }
    }
  });

  it("geniş tabanlı parçaların hiçbir kenarı havada kalmaz", () => {
    const { karada } = dekorOrnekleri(arazi);
    const kara = parcalar.filter((parca) => !parca.suda);
    expect(karada).toHaveLength(kara.length);
    kara.forEach((parca, i) => {
      const r = parca.oturma ?? 0;
      const ornek = karada[i]!;
      expect(ornek.model).toBe(parca.model);
      for (const [dx, dz] of [
        [0, 0],
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r],
      ] as const) {
        // Parçanın tabanı, kenarlarındaki zeminden yüksekte durmaz (elle verilen küçük paylar dışında).
        const pay = Math.max(0, parca.yukseklik ?? 0) + 1e-6;
        expect(ornek.y, parca.model).toBeLessThanOrEqual(arazi.yukseklik(parca.x + dx, parca.z + dz) + pay);
      }
    });
  });

  it("suda duranların yüksekliği su yüzeyine göredir", () => {
    const { suda } = dekorOrnekleri(arazi);
    expect(suda.map((ornek) => ornek.model)).toEqual(["kano"]);
    expect(suda[0]!.y).toBeCloseTo(SU_SEVIYESI - 0.1);
  });

  it("hiçbir parça evin içinde ya da saçağının altında değildir", () => {
    for (const parca of parcalar) {
      const iceride =
        Math.abs(parca.x - CATI_ALANI.x) < CATI_ALANI.yariEn && Math.abs(parca.z - CATI_ALANI.z) < CATI_ALANI.yariBoy;
      expect(iceride, `${parca.model} (${parca.x}, ${parca.z})`).toBe(false);
    }
  });

  it("engeller yolları kapatmaz", () => {
    for (const daire of engeller.daireler) {
      expect(yolUzakligi(daire.x, daire.z) - daire.r, `daire (${daire.x}, ${daire.z})`).toBeGreaterThan(0.6);
    }
    for (const kutu of engeller.kutular) {
      const yaricap = Math.hypot(kutu.yariEn, kutu.yariBoy);
      expect(yolUzakligi(kutu.x, kutu.z) - yaricap, `kutu (${kutu.x}, ${kutu.z})`).toBeGreaterThan(0.6);
    }
  });

  it("eğitmenin başladığı yer ve kapıdan yol ayrımına giden yol açıktır", () => {
    const tum = izgara();
    expect(tum.carpiyorMu(EGITMEN_BASLANGIC.x, EGITMEN_BASLANGIC.z, 0.4)).toBe(false);
    const kapiZ = ODA.z - ODA.yariBoy;
    for (let z = kapiZ - 0.8; z >= KAPI_ONU.z - 1; z -= 0.2) {
      expect(tum.carpiyorMu(KAPI_ONU.x, z, 0.6), `z = ${z.toFixed(1)}`).toBe(false);
    }
  });

  it("bostana yalnızca batıdaki kapısından girilir", () => {
    const tum = izgara();
    const ortaZ = (BOSTAN.z0 + BOSTAN.z1) / 2;
    // Kapı boşluğu ve bostanın içi açık.
    expect(tum.carpiyorMu(BOSTAN.x0, ortaZ, 0.4)).toBe(false);
    expect(tum.carpiyorMu((BOSTAN.x0 + BOSTAN.x1) / 2, ortaZ, 0.4)).toBe(false);
    // Çitin geri kalanı boyunca geçit yok.
    for (let z = BOSTAN.z0; z <= BOSTAN.z1; z += 0.3) {
      expect(tum.carpiyorMu(BOSTAN.x1, z, 0.3), `doğu z = ${z.toFixed(1)}`).toBe(true);
      if (Math.abs(z - ortaZ) > 1.2) expect(tum.carpiyorMu(BOSTAN.x0, z, 0.3), `batı z = ${z.toFixed(1)}`).toBe(true);
    }
    for (let x = BOSTAN.x0; x <= BOSTAN.x1; x += 0.3) {
      expect(tum.carpiyorMu(x, BOSTAN.z0, 0.3), `güney x = ${x.toFixed(1)}`).toBe(true);
      expect(tum.carpiyorMu(x, BOSTAN.z1, 0.3), `kuzey x = ${x.toFixed(1)}`).toBe(true);
    }
  });

  it("uzun parçaların engeli, parçanın baktığı yön boyunca dizilir", () => {
    const bank = parcalar.find((parca) => parca.model === "bank")!;
    const yakindakiler = engeller.daireler.filter((daire) => Math.hypot(daire.x - bank.x, daire.z - bank.z) < 0.7);
    expect(yakindakiler).toHaveLength(3);
    const uc = yakindakiler.find((daire) => Math.hypot(daire.x - bank.x, daire.z - bank.z) > 0.5)!;
    const yon = Math.atan2(uc.x - bank.x, uc.z - bank.z);
    // Uçtaki daire ya önde ya arkada: bankın dönüşüyle aynı doğrultuda.
    expect(Math.abs(Math.sin(yon - bank.donus))).toBeLessThan(1e-6);
  });
});
