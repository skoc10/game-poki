import { describe, expect, it } from "vitest";
import { Arazi, DUNYA_YARICAPI, SU_SEVIYESI } from "../dunya/arazi";
import { GUC_SAYISI, bilinenGucSayisi, gelistirmeBedeli, kademeCarpani, turunGucleri, AZAMI_GUC_KADEMESI } from "./gucler";
import { YASAM_ALANLARI } from "./yasamAlanlari";
import { YAREN_TURLERI, type YarenKimligi } from "./yarenler";

const TURLER = Object.keys(YAREN_TURLERI) as YarenKimligi[];
const arazi = new Arazi();

describe("yaren türleri", () => {
  it("her parçanın rengi ve eklemi türün görünümünde tanımlıdır", () => {
    for (const kimlik of TURLER) {
      const { gorunum, ad } = YAREN_TURLERI[kimlik];
      for (const parca of gorunum.parcalar) {
        // Renksiz oyuk yalnızca biçimi değiştirir.
        if (parca.renk !== undefined || parca.tur !== "oyuk") expect(gorunum.renkler[parca.renk!], `${ad}: ${parca.renk}`).toBeDefined();
        expect(gorunum.eklemler[parca.eklem ?? "govde"], `${ad}: ${parca.eklem}`).toBeDefined();
      }
      expect(gorunum.yaricap).toBeGreaterThan(0);
      expect(gorunum.boy).toBeGreaterThan(0);
    }
  });

  it("alfa türlerin dövüş biçimi küçük halinden çok daha iridir ve eksiksiz tanımlıdır", () => {
    const alfalar = TURLER.filter((kimlik) => YAREN_TURLERI[kimlik].alfa);
    expect(alfalar.length).toBeGreaterThanOrEqual(3);
    // Karada, denizde ve gökte birer alfa bulunur.
    expect(new Set(alfalar.map((kimlik) => YAREN_TURLERI[kimlik].yasam ?? "kara")).size).toBe(3);
    for (const kimlik of alfalar) {
      const tur = YAREN_TURLERI[kimlik];
      const alfa = tur.alfa!;
      expect(tur.gorunum.boy, tur.ad).toBeLessThan(0.7);
      expect(alfa.gorunum.boy, alfa.ad).toBeGreaterThan(tur.gorunum.boy * 3.5);
      expect(alfa.saldiri).toBeGreaterThan(1.3);
      expect(alfa.savunma).toBeGreaterThan(1.3);
      expect(alfa.ad).not.toBe(tur.ad);
      for (const parca of alfa.gorunum.parcalar) {
        if (parca.renk !== undefined || parca.tur !== "oyuk") expect(alfa.gorunum.renkler[parca.renk!], `${alfa.ad}: ${parca.renk}`).toBeDefined();
        expect(alfa.gorunum.eklemler[parca.eklem ?? "govde"], `${alfa.ad}: ${parca.eklem}`).toBeDefined();
      }
      // Küçük halini ele veren ışıyan yıldız.
      expect(tur.gorunum.parcalar.some((parca) => parca.renk === "alfa" && parca.isiyan)).toBe(true);
    }
  });

  it("uçan türlerin iki kanadı ve uçuş yüksekliği vardır", () => {
    const ucanlar = TURLER.filter((kimlik) => YAREN_TURLERI[kimlik].yasam === "hava");
    expect(ucanlar.length).toBeGreaterThanOrEqual(3);
    for (const kimlik of ucanlar) {
      const tur = YAREN_TURLERI[kimlik];
      expect(tur.gorunum.eklemler.kanatSol, tur.ad).toBeDefined();
      expect(tur.gorunum.eklemler.kanatSag, tur.ad).toBeDefined();
      expect(tur.ucus, tur.ad).toBeGreaterThan(1);
    }
  });

  it("devler insandan iridir, canları ve darbeleri sıradan yarenlerden fazladır", () => {
    const devler = TURLER.filter((kimlik) => YAREN_TURLERI[kimlik].mizac === "dev");
    const siradanlar = TURLER.filter((kimlik) => ["uysal", "urkek", "inatci"].includes(YAREN_TURLERI[kimlik].mizac));
    const enCanli = Math.max(...siradanlar.map((kimlik) => YAREN_TURLERI[kimlik].temel.can));
    const enSert = Math.max(...siradanlar.map((kimlik) => YAREN_TURLERI[kimlik].temel.saldiri));
    expect(devler.length).toBeGreaterThanOrEqual(4);
    for (const kimlik of devler) {
      const tur = YAREN_TURLERI[kimlik];
      // Uçan dev yassıdır; iriliği kanat açıklığındadır.
      if (tur.yasam !== "hava") expect(tur.gorunum.boy, tur.ad).toBeGreaterThan(1.8);
      expect(tur.temel.can, tur.ad).toBeGreaterThan(enCanli * 1.5);
      expect(tur.temel.saldiri, tur.ad).toBeGreaterThan(enSert);
      expect(tur.guc.guc, tur.ad).toBeGreaterThan(20);
    }
  });

  it("deniz yarenleri de vardır ve hepsi kendi başına dövüşebilecek özelliktedir", () => {
    const denizdekiler = TURLER.filter((kimlik) => YAREN_TURLERI[kimlik].yasam === "su");
    expect(denizdekiler.length).toBeGreaterThanOrEqual(4);
    for (const kimlik of denizdekiler) expect(YAREN_TURLERI[kimlik].temel.hiz).toBeGreaterThan(0);
  });
});

describe("güçler", () => {
  it("her türün üç farklı gücü vardır: ilki baştan bilinir, öbürleri seviyeyle öğrenilir", () => {
    for (const kimlik of TURLER) {
      const gucler = turunGucleri(YAREN_TURLERI[kimlik]);
      expect(gucler).toHaveLength(GUC_SAYISI);
      expect(new Set(gucler.map((guc) => guc.ad)).size).toBe(GUC_SAYISI);
      expect(gucler[0]!.seviye).toBeUndefined();
      expect(gucler[1]!.seviye!).toBeLessThan(gucler[2]!.seviye!);
      for (const guc of gucler) {
        expect(guc.guc).toBeGreaterThan(0);
        expect(guc.bekleme).toBeGreaterThan(0);
        expect(guc.menzil).toBeGreaterThan(3);
      }
    }
  });

  it("bilinen güç sayısı seviyeyle artar", () => {
    expect(bilinenGucSayisi(1)).toBe(1);
    expect(bilinenGucSayisi(5)).toBe(1);
    expect(bilinenGucSayisi(6)).toBe(2);
    expect(bilinenGucSayisi(11)).toBe(2);
    expect(bilinenGucSayisi(12)).toBe(3);
    expect(bilinenGucSayisi(30)).toBe(3);
  });

  it("kademe hasarı artırır, bedel kademeyle büyür, son kademede geliştirilemez", () => {
    expect(kademeCarpani(1)).toBe(1);
    for (let kademe = 1; kademe < AZAMI_GUC_KADEMESI; kademe++) {
      expect(kademeCarpani(kademe + 1)).toBeGreaterThan(kademeCarpani(kademe));
      expect(gelistirmeBedeli(kademe)).toBeGreaterThan(0);
      if (kademe > 1) expect(gelistirmeBedeli(kademe)!).toBeGreaterThan(gelistirmeBedeli(kademe - 1)!);
    }
    expect(gelistirmeBedeli(AZAMI_GUC_KADEMESI)).toBeNull();
  });
});

describe("yaşam alanları", () => {
  it("kimlikleri birbirinden farklıdır ve dünyanın içindedir", () => {
    expect(new Set(YASAM_ALANLARI.map((alan) => alan.kimlik)).size).toBe(YASAM_ALANLARI.length);
    for (const alan of YASAM_ALANLARI) {
      expect(YAREN_TURLERI[alan.tur], alan.kimlik).toBeDefined();
      expect(Math.hypot(alan.x, alan.z) + alan.r, alan.kimlik).toBeLessThan(DUNYA_YARICAPI);
      expect(alan.adet[0]).toBeLessThanOrEqual(alan.adet[1]);
      expect(alan.seviye[0]).toBeLessThanOrEqual(alan.seviye[1]);
    }
  });

  it("her türün yabanda en az bir alanı vardır (başlangıç yarenleri dışında)", () => {
    for (const kimlik of TURLER) {
      if (YAREN_TURLERI[kimlik].mizac === "baslangic") continue;
      expect(YASAM_ALANLARI.some((alan) => alan.tur === kimlik), kimlik).toBe(true);
    }
  });

  it("deniz yarenlerinin alanında yüzecek su, kara yarenlerinin alanında basacak toprak vardır", () => {
    for (const alan of YASAM_ALANLARI) {
      const yasam = YAREN_TURLERI[alan.tur].yasam ?? "kara";
      if (yasam === "hava") continue;
      let suda = 0;
      let karada = 0;
      const adim = alan.r / 4;
      for (let dx = -alan.r; dx <= alan.r; dx += adim) {
        for (let dz = -alan.r; dz <= alan.r; dz += adim) {
          if (Math.hypot(dx, dz) > alan.r * 0.85) continue;
          const y = arazi.yukseklik(alan.x + dx, alan.z + dz);
          if (y < SU_SEVIYESI - 0.9) suda++;
          else if (y > SU_SEVIYESI + 0.15) karada++;
        }
      }
      const toplam = suda + karada || 1;
      if (yasam === "su") expect(suda / toplam, alan.kimlik).toBeGreaterThan(0.3);
      else expect(karada / toplam, alan.kimlik).toBeGreaterThan(0.5);
    }
  });
});
