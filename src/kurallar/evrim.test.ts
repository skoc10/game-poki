import { describe, expect, it } from "vitest";
import { EVRIMLER, EVRIM_SEVIYELERI, gucAdi, kademe, kademeSirasi, sonrakiKademe, yarenAdi } from "../veri/evrimler";
import { YAREN_TURLERI, type YarenKimligi } from "../veri/yarenler";
import { AZAMI_SEVIYE, bireyOlustur, deneyimEkle, gerekenDeneyim, ozellikler } from "./birey";

const TURLER = Object.keys(YAREN_TURLERI) as YarenKimligi[];

describe("evrim kademeleri", () => {
  it("her türün üç kademesi vardır; ilki türün kendi adını taşır", () => {
    for (const tur of TURLER) {
      const liste = EVRIMLER[tur];
      expect(liste, tur).toHaveLength(3);
      expect(liste[0]!.ad).toBe(YAREN_TURLERI[tur].ad);
      expect(liste[0]).toMatchObject({ seviye: 1, boy: 1, ozellik: 1, guc: 1 });
    }
  });

  it("kademe adları oyunun bütününde birbirinden farklıdır", () => {
    const adlar = TURLER.flatMap((tur) => EVRIMLER[tur].map((k) => k.ad));
    expect(new Set(adlar).size).toBe(adlar.length);
  });

  it("her kademe öncekinden iri ve güçlüdür, daha yüksek seviyede gelir", () => {
    for (const tur of TURLER) {
      const liste = EVRIMLER[tur];
      for (let i = 1; i < liste.length; i++) {
        expect(liste[i]!.seviye).toBeGreaterThan(liste[i - 1]!.seviye);
        expect(liste[i]!.boy).toBeGreaterThan(liste[i - 1]!.boy);
        expect(liste[i]!.ozellik).toBeGreaterThan(liste[i - 1]!.ozellik);
        expect(liste[i]!.guc).toBeGreaterThan(liste[i - 1]!.guc);
        expect(liste[i]!.seviye).toBeLessThan(AZAMI_SEVIYE);
      }
    }
  });

  it("kademe seviyeden hesaplanır", () => {
    const [ikinci, ucuncu] = EVRIM_SEVIYELERI;
    expect(kademeSirasi("carkil", 1)).toBe(0);
    expect(kademeSirasi("carkil", ikinci - 1)).toBe(0);
    expect(kademeSirasi("carkil", ikinci)).toBe(1);
    expect(kademeSirasi("carkil", ucuncu - 1)).toBe(1);
    expect(kademeSirasi("carkil", ucuncu)).toBe(2);
    expect(kademeSirasi("carkil", AZAMI_SEVIYE)).toBe(2);
    expect(sonrakiKademe("carkil", 5)?.ad).toBe("Çağıl");
    expect(sonrakiKademe("carkil", ucuncu)).toBeNull();
  });

  it("ad ve imza gücünün adı kademeyle değişir", () => {
    expect(yarenAdi({ tur: "carkil", seviye: 5 })).toBe("Çarkıl");
    expect(yarenAdi({ tur: "carkil", seviye: 8 })).toBe("Çağıl");
    expect(yarenAdi({ tur: "carkil", seviye: 20 })).toBe("Girdabıl");
    expect(gucAdi("Su Çarkı", "carkil", 5)).toBe("Su Çarkı");
    expect(gucAdi("Su Çarkı", "carkil", 8)).toBe("Güçlü Su Çarkı");
    expect(gucAdi("Su Çarkı", "carkil", 16)).toBe("Ulu Su Çarkı");
  });
});

describe("evrimin özelliklere etkisi", () => {
  it("evrim seviyesinde özellikler sıradan bir seviye atlayıştan çok daha fazla artar", () => {
    for (const tur of TURLER) {
      const esik = EVRIM_SEVIYELERI[0];
      const once = ozellikler(tur, esik - 1);
      const sonra = ozellikler(tur, esik);
      const siradan = ozellikler(tur, esik - 1).can / ozellikler(tur, esik - 2).can;
      expect(sonra.can / once.can).toBeGreaterThan(siradan + 0.15);
      expect(sonra.saldiri / once.saldiri).toBeGreaterThan(1.2);
      expect(sonra.savunma / once.savunma).toBeGreaterThan(1.2);
      expect(kademe(tur, esik).guc).toBeGreaterThan(kademe(tur, esik - 1).guc);
    }
  });

  it("deneyimle evrim seviyesine çıkan yaren evrilir ve canı yeni azamiye göre artar", () => {
    const esik = EVRIM_SEVIYELERI[0];
    const birey = bireyOlustur(1, "korpul", esik - 1);
    const oncekiCan = birey.can;
    expect(yarenAdi(birey)).toBe("Korpul");
    expect(deneyimEkle(birey, gerekenDeneyim(esik - 1))).toBe(1);
    expect(birey.seviye).toBe(esik);
    expect(yarenAdi(birey)).toBe("Közpul");
    expect(birey.can).toBe(ozellikler("korpul", esik).can);
    expect(birey.can).toBeGreaterThan(oncekiCan * 1.25);
  });
});
