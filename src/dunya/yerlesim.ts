import { katmanliGurultu, rastgeleUret } from "../cekirdek/rastgele";
import { ALAN_YARICAPI, BASLANGIC, SU_SEVIYESI, yolUzakligi, type Arazi } from "./arazi";

export type BitkiTuru = "cam" | "mese" | "kaya" | "cali";

/** Arazi üzerine yerleştirilmiş tek bir ağaç, kaya ya da çalı. */
export interface Yerlesim {
  tur: BitkiTuru;
  x: number;
  y: number;
  z: number;
  olcek: number;
  /** Dikey eksen çevresinde dönüş (radyan). */
  donus: number;
}

/** Ölçek 1 iken engel yarıçapı; 0 ise içinden geçilir. */
export const ENGEL_YARICAPI: Record<BitkiTuru, number> = {
  cam: 0.4,
  mese: 0.5,
  kaya: 0.85,
  cali: 0,
};

const TOHUM = 4177;

/** Ağaçların, alanın kenarından sınır tepelerine doğru ne kadar uzağa ekildiği. */
export const AGAC_TASMASI = 44;
/** Kaya ve çalıların alanın kenarından ne kadar uzağa konduğu. */
export const KAYA_TASMASI = 18;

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
  return true;
}

/**
 * Ağaç, kaya ve çalıların yerlerini üretir. Sonuç her çalıştırmada aynıdır.
 * Ağaçlar bir yoğunluk haritasına göre kümelenir; böylece koruluklar ve
 * açıklıklar oluşur.
 */
export function yerlesimUret(arazi: Arazi): Yerlesim[] {
  const rastgele = rastgeleUret(TOHUM);
  const sonuc: Yerlesim[] = [];
  const sinir = ALAN_YARICAPI + AGAC_TASMASI + 2;

  const izgaraGez = (adim: number, yerlestir: (x: number, z: number) => void): void => {
    for (let gz = -sinir; gz < sinir; gz += adim) {
      for (let gx = -sinir; gx < sinir; gx += adim) {
        yerlestir(gx + rastgele() * adim, gz + rastgele() * adim);
      }
    }
  };

  // Ağaçlar
  const agacKosulu: YerKosulu = { tasma: AGAC_TASMASI, meydanBoslugu: 12, yolBoslugu: 2.6, azamiEgim: 1.05 };
  izgaraGez(6, (x, z) => {
    const sans = rastgele();
    const turSansi = rastgele();
    const olcek = 0.8 + rastgele() * 0.7;
    const donus = rastgele() * Math.PI * 2;
    if (!uygunMu(arazi, x, z, agacKosulu)) return;
    const yogunluk = katmanliGurultu(x * 0.018, z * 0.018, 911, 2);
    // Sınır tepeleri alanın içinden daha sık ağaçlıdır.
    const tepeDestegi = Math.hypot(x, z) > ALAN_YARICAPI ? 0.3 : 0;
    if (sans > (yogunluk - 0.38) * 2.2 + tepeDestegi) return;
    const y = arazi.yukseklik(x, z);
    const tur: BitkiTuru = y > 5.2 || turSansi < 0.25 ? "cam" : "mese";
    sonuc.push({ tur, x, y: y - 0.1, z, olcek, donus });
  });

  // Kayalar
  const kayaKosulu: YerKosulu = { tasma: KAYA_TASMASI, meydanBoslugu: 9, yolBoslugu: 2.2, azamiEgim: 0.75 };
  izgaraGez(11, (x, z) => {
    const sans = rastgele();
    const olcek = 0.6 + rastgele() * 1.1;
    const donus = rastgele() * Math.PI * 2;
    if (sans > 0.2) return;
    if (!uygunMu(arazi, x, z, kayaKosulu)) return;
    sonuc.push({ tur: "kaya", x, y: arazi.yukseklik(x, z) - 0.2 * olcek, z, olcek, donus });
  });

  // Çalılar
  const caliKosulu: YerKosulu = { tasma: KAYA_TASMASI, meydanBoslugu: 7, yolBoslugu: 1.6, azamiEgim: 0.75 };
  izgaraGez(8, (x, z) => {
    const sans = rastgele();
    const olcek = 0.7 + rastgele() * 0.7;
    const donus = rastgele() * Math.PI * 2;
    if (sans > 0.22) return;
    if (!uygunMu(arazi, x, z, caliKosulu)) return;
    sonuc.push({ tur: "cali", x, y: arazi.yukseklik(x, z) - 0.05, z, olcek, donus });
  });

  return sonuc;
}
