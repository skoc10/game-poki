import { katmanliGurultu, rastgeleUret } from "../cekirdek/rastgele";
import { ALAN_YARICAPI, BASLANGIC, SU_SEVIYESI, yolUzakligi, type Arazi } from "./arazi";
import { dekorAlanindaMi } from "./dekorDuzeni";
import { yapiAlanindaMi } from "./yapiDuzeni";

export type BitkiTuru = "cam" | "mese" | "kaya" | "cali" | "cicek" | "ot" | "mantar" | "kutuk" | "nilufer";

/** Araziye serpilmiş tek bir ağaç, kaya, çalı, çiçek ve benzeri. */
export interface Yerlesim {
  tur: BitkiTuru;
  x: number;
  y: number;
  z: number;
  olcek: number;
  /** Dikey eksen çevresinde dönüş (radyan). */
  donus: number;
  /** Türün modellerinden hangisinin kullanılacağı: 0 ile 1 arasında. */
  cesit: number;
}

/** Ölçek 1 iken engel yarıçapı; 0 ise içinden geçilir. */
export const ENGEL_YARICAPI: Record<BitkiTuru, number> = {
  cam: 0.4,
  mese: 0.5,
  kaya: 0.85,
  cali: 0,
  cicek: 0,
  ot: 0,
  mantar: 0,
  kutuk: 0.42,
  nilufer: 0,
};

const TOHUM = 4177;

/** Ağaçların, alanın kenarından sınır tepelerine doğru ne kadar uzağa ekildiği. */
export const AGAC_TASMASI = 44;
/** Kaya ve çalıların alanın kenarından ne kadar uzağa konduğu. */
export const KAYA_TASMASI = 18;
/** Çiçek, ot gibi küçük şeylerin alanın kenarından ne kadar uzağa konduğu. */
export const OT_TASMASI = 6;

/** Nilüferlerin durduğu suyun en az ve en çok derinliği. */
export const NILUFER_DERINLIGI = { enAz: 0.12, enCok: 1.4 };

interface YerKosulu {
  /** Alanın kenarından dışarı doğru en fazla ne kadar uzakta olabilir. */
  tasma: number;
  /** Başlangıç meydanından en az ne kadar uzakta olmalı. */
  meydanBoslugu: number;
  /** Yolun ortasından en az ne kadar uzakta olmalı. */
  yolBoslugu: number;
  /** Durabileceği en dik eğim. */
  azamiEgim: number;
}

function uygunMu(arazi: Arazi, x: number, z: number, kosul: YerKosulu): boolean {
  if (Math.hypot(x, z) > ALAN_YARICAPI + kosul.tasma) return false;
  if (Math.hypot(x - BASLANGIC.x, z - BASLANGIC.z) < kosul.meydanBoslugu) return false;
  if (arazi.yukseklik(x, z) < SU_SEVIYESI + 0.35) return false;
  if (arazi.egim(x, z) > kosul.azamiEgim) return false;
  if (yolUzakligi(x, z) < kosul.yolBoslugu) return false;
  if (dekorAlanindaMi(x, z) || yapiAlanindaMi(x, z)) return false;
  return true;
}

/** Ağaçların ne kadar sık olduğu: 0 açıklık, 1 sık koru. */
function agacYogunlugu(x: number, z: number): number {
  return katmanliGurultu(x * 0.018, z * 0.018, 911, 2);
}

/**
 * Ağaç, kaya, çalı ve öteki bitkilerin yerlerini üretir. Sonuç her
 * çalıştırmada aynıdır. Ağaçlar bir yoğunluk haritasına göre kümelenir;
 * böylece koruluklar ve açıklıklar oluşur. Her tür kendi sayı dizisini
 * kullandığı için bir türe yapılan ekleme ötekilerin yerini değiştirmez.
 */
export function yerlesimUret(arazi: Arazi): Yerlesim[] {
  const sonuc: Yerlesim[] = [];

  const izgaraGez = (
    adim: number,
    sinir: number,
    rastgele: () => number,
    yerlestir: (x: number, z: number) => void,
  ): void => {
    for (let gz = -sinir; gz < sinir; gz += adim) {
      for (let gx = -sinir; gx < sinir; gx += adim) {
        yerlestir(gx + rastgele() * adim, gz + rastgele() * adim);
      }
    }
  };

  const rastgele = rastgeleUret(TOHUM);
  const cesit = rastgeleUret(TOHUM + 1);
  const genisSinir = ALAN_YARICAPI + AGAC_TASMASI + 2;

  // Ağaçlar
  const agacKosulu: YerKosulu = { tasma: AGAC_TASMASI, meydanBoslugu: 12, yolBoslugu: 2.6, azamiEgim: 1.05 };
  izgaraGez(6, genisSinir, rastgele, (x, z) => {
    const sans = rastgele();
    const turSansi = rastgele();
    const olcek = 0.8 + rastgele() * 0.7;
    const donus = rastgele() * Math.PI * 2;
    if (!uygunMu(arazi, x, z, agacKosulu)) return;
    // Sınır tepeleri alanın içinden daha sık ağaçlıdır.
    const tepeDestegi = Math.hypot(x, z) > ALAN_YARICAPI ? 0.3 : 0;
    if (sans > (agacYogunlugu(x, z) - 0.38) * 2.2 + tepeDestegi) return;
    const y = arazi.yukseklik(x, z);
    const tur: BitkiTuru = y > 5.2 || turSansi < 0.25 ? "cam" : "mese";
    // Gövde, yamaçta aşağı bakan yanı havada kalmasın diye biraz gömülür.
    const gomme = 0.1 + arazi.egim(x, z) * 0.25;
    sonuc.push({ tur, x, y: y - gomme, z, olcek, donus, cesit: cesit() });
  });
  const agacSayisi = sonuc.length;

  // Kayalar
  const kayaKosulu: YerKosulu = { tasma: KAYA_TASMASI, meydanBoslugu: 9, yolBoslugu: 2.2, azamiEgim: 0.75 };
  izgaraGez(11, genisSinir, rastgele, (x, z) => {
    const sans = rastgele();
    const olcek = 0.6 + rastgele() * 1.1;
    const donus = rastgele() * Math.PI * 2;
    if (sans > 0.2) return;
    if (!uygunMu(arazi, x, z, kayaKosulu)) return;
    const gomme = (0.06 + Math.min(arazi.egim(x, z), 0.7) * 0.5) * olcek;
    sonuc.push({ tur: "kaya", x, y: arazi.yukseklik(x, z) - gomme, z, olcek, donus, cesit: cesit() });
  });

  // Çalılar
  const caliKosulu: YerKosulu = { tasma: KAYA_TASMASI, meydanBoslugu: 7, yolBoslugu: 1.6, azamiEgim: 0.75 };
  izgaraGez(8, genisSinir, rastgele, (x, z) => {
    const sans = rastgele();
    const olcek = 0.7 + rastgele() * 0.7;
    const donus = rastgele() * Math.PI * 2;
    if (sans > 0.22) return;
    if (!uygunMu(arazi, x, z, caliKosulu)) return;
    const gomme = (0.04 + arazi.egim(x, z) * 0.3) * olcek;
    sonuc.push({ tur: "cali", x, y: arazi.yukseklik(x, z) - gomme, z, olcek, donus, cesit: cesit() });
  });

  const kucukSinir = ALAN_YARICAPI + OT_TASMASI + 2;
  const kucukKosul: YerKosulu = { tasma: OT_TASMASI, meydanBoslugu: 7.5, yolBoslugu: 1.5, azamiEgim: 0.6 };

  // Çiçekler: açıklıklarda öbek öbek açar, her öbek tek renktedir.
  const cicek = rastgeleUret(TOHUM + 11);
  izgaraGez(9, kucukSinir, cicek, (x, z) => {
    const sans = cicek();
    const renk = Math.floor(cicek() * 3);
    const adet = 3 + Math.floor(cicek() * 5);
    const obek = Array.from({ length: 7 }, () => ({
      aci: cicek() * Math.PI * 2,
      uzaklik: 0.3 + cicek() * 1.6,
      bicim: cicek(),
      olcek: 0.8 + cicek() * 0.5,
      donus: cicek() * Math.PI * 2,
    }));
    if (sans > 0.55 || katmanliGurultu(x * 0.03, z * 0.03, 517, 2) < 0.5) return;
    for (const c of obek.slice(0, adet)) {
      const cx = x + Math.cos(c.aci) * c.uzaklik;
      const cz = z + Math.sin(c.aci) * c.uzaklik;
      if (!uygunMu(arazi, cx, cz, kucukKosul)) continue;
      // Modeller renk renk, her renkten üç biçim olarak sıralıdır.
      sonuc.push({
        tur: "cicek",
        x: cx,
        y: arazi.yukseklik(cx, cz) - 0.02,
        z: cz,
        olcek: c.olcek,
        donus: c.donus,
        cesit: (renk + c.bicim) / 3,
      });
    }
  });

  // Ot öbekleri
  const ot = rastgeleUret(TOHUM + 12);
  izgaraGez(4.5, kucukSinir, ot, (x, z) => {
    const sans = ot();
    const adet = 1 + Math.floor(ot() * 2);
    const obek = Array.from({ length: 2 }, () => ({
      dx: (ot() - 0.5) * 1.6,
      dz: (ot() - 0.5) * 1.6,
      olcek: 0.75 + ot() * 0.6,
      donus: ot() * Math.PI * 2,
      cesit: ot(),
    }));
    if (sans > 0.3) return;
    for (const o of obek.slice(0, adet)) {
      const ox = x + o.dx;
      const oz = z + o.dz;
      if (!uygunMu(arazi, ox, oz, kucukKosul)) continue;
      const y = arazi.yukseklik(ox, oz) - 0.03 - arazi.egim(ox, oz) * 0.12;
      sonuc.push({ tur: "ot", x: ox, y, z: oz, olcek: o.olcek, donus: o.donus, cesit: o.cesit });
    }
  });

  // Mantarlar: ağaç diplerinde.
  const mantar = rastgeleUret(TOHUM + 13);
  for (const agac of sonuc.slice(0, agacSayisi)) {
    const sans = mantar();
    const adet = 1 + Math.floor(mantar() * 2);
    const obek = Array.from({ length: 2 }, () => ({
      aci: mantar() * Math.PI * 2,
      uzaklik: 0.75 + mantar() * 0.6,
      olcek: 0.8 + mantar() * 0.6,
      donus: mantar() * Math.PI * 2,
      cesit: mantar(),
    }));
    if (sans > 0.2) continue;
    for (const m of obek.slice(0, adet)) {
      const mx = agac.x + Math.cos(m.aci) * m.uzaklik * agac.olcek;
      const mz = agac.z + Math.sin(m.aci) * m.uzaklik * agac.olcek;
      if (!uygunMu(arazi, mx, mz, kucukKosul)) continue;
      const y = arazi.yukseklik(mx, mz) - 0.02;
      sonuc.push({ tur: "mantar", x: mx, y, z: mz, olcek: m.olcek, donus: m.donus, cesit: m.cesit });
    }
  }

  // Kütükler: koruların içinde ve kıyısında, öteki engellerden uzakta.
  const kutuk = rastgeleUret(TOHUM + 14);
  const kutukKosulu: YerKosulu = { tasma: 0, meydanBoslugu: 10, yolBoslugu: 2.2, azamiEgim: 0.5 };
  const engeller = sonuc.filter((yer) => ENGEL_YARICAPI[yer.tur] > 0);
  izgaraGez(15, ALAN_YARICAPI + 2, kutuk, (x, z) => {
    const sans = kutuk();
    const olcek = 0.85 + kutuk() * 0.5;
    const donus = kutuk() * Math.PI * 2;
    const secim = kutuk();
    if (sans > 0.45 || agacYogunlugu(x, z) < 0.42) return;
    if (!uygunMu(arazi, x, z, kutukKosulu)) return;
    if (engeller.some((yer) => Math.hypot(yer.x - x, yer.z - z) < 1.8 + ENGEL_YARICAPI[yer.tur] * yer.olcek)) return;
    const gomme = 0.05 + arazi.egim(x, z) * 0.3;
    sonuc.push({ tur: "kutuk", x, y: arazi.yukseklik(x, z) - gomme, z, olcek, donus, cesit: secim });
  });

  // Nilüferler: kıyıya yakın sığ suda, su yüzeyinde.
  const nilufer = rastgeleUret(TOHUM + 15);
  izgaraGez(2.6, ALAN_YARICAPI, nilufer, (x, z) => {
    const sans = nilufer();
    const olcek = 0.8 + nilufer() * 0.6;
    const donus = nilufer() * Math.PI * 2;
    const secim = nilufer();
    if (sans > 0.4 || Math.hypot(x, z) > ALAN_YARICAPI || dekorAlanindaMi(x, z) || yapiAlanindaMi(x, z)) return;
    const derinlik = arazi.suDerinligi(x, z);
    if (derinlik < NILUFER_DERINLIGI.enAz || derinlik > NILUFER_DERINLIGI.enCok) return;
    sonuc.push({ tur: "nilufer", x, y: SU_SEVIYESI + 0.015, z, olcek, donus, cesit: secim });
  });

  return sonuc;
}
