import { kademe } from "../veri/evrimler";
import { GUC_SAYISI, kademeCarpani } from "../veri/gucler";
import { YAREN_TURLERI, type TemelOzellikler, type YarenKimligi } from "../veri/yarenler";

/** Bir yarenin çıkabileceği en yüksek seviye. */
export const AZAMI_SEVIYE = 30;
/** Usta Ocağı'nda seçilen yarenin seviyesi. */
export const BASLANGIC_SEVIYESI = 5;
/** Bayılan yarenin dövüşe dönmeden önce dinlenmesi gereken süre (saniye). */
export const DINLENME_SURESI = 45;
/** Dinlenmesi biten yarenin canının ne kadarı dolmuş olur. */
export const DINLENME_SONRASI_CAN = 0.5;
/** Ocağın yanında dinlenme ve iyileşme bu kadar kat hızlanır. */
export const OCAK_CARPANI = 5;
/** Dövüş dışında saniyede dolan can; azami canın oranı olarak. */
export const IYILESME_HIZI = 0.02;

/**
 * Tek bir yaren. Seviyesi, deneyimi ve canı yalnızca ona aittir; aynı
 * türden iki yaren farklı seviyelerde olabilir.
 */
export interface YarenBireyi {
  /** Koleksiyondaki sıra numarası; yabanıl yarende 0. */
  no: number;
  tur: YarenKimligi;
  seviye: number;
  /** Bir sonraki seviyeye doğru birikmiş deneyim. */
  deneyim: number;
  can: number;
  /** Bayıldıktan sonra kalan dinlenme süresi (saniye); 0 ise dövüşebilir. */
  dinlenme: number;
  /** Güçlerinin kademesi, öğrenildikleri sırayla; Güç Özü ile yükseltilir. */
  gucKademeleri: number[];
}

export type DovusSonucu = "kazandi" | "yakaladi" | "kaybetti";

/** Türün verilen seviyedeki özellikleri; evrim kademesinin çarpanı da içindedir. */
export function ozellikler(tur: YarenKimligi, seviye: number): TemelOzellikler {
  const temel = YAREN_TURLERI[tur].temel;
  const kat = seviye - 1;
  const evrim = kademe(tur, seviye).ozellik;
  return {
    can: Math.round(temel.can * (1 + 0.1 * kat) * evrim),
    saldiri: temel.saldiri * (1 + 0.08 * kat) * evrim,
    savunma: temel.savunma * (1 + 0.08 * kat) * evrim,
    // Evrilen yaren irileşir; hızı evrimle değil yalnızca seviyeyle artar.
    hiz: temel.hiz * (1 + 0.02 * kat),
  };
}

export function azamiCan(birey: YarenBireyi): number {
  return ozellikler(birey.tur, birey.seviye).can;
}

/** Yarenin canının azami canına oranı (0..1). */
export function canOrani(birey: YarenBireyi): number {
  return birey.can / azamiCan(birey);
}

/** Canı dolu, deneyimi sıfır yeni bir yaren. */
export function bireyOlustur(no: number, tur: YarenKimligi, seviye: number): YarenBireyi {
  const gecerli = Math.min(AZAMI_SEVIYE, Math.max(1, Math.round(seviye)));
  return {
    no,
    tur,
    seviye: gecerli,
    deneyim: 0,
    can: ozellikler(tur, gecerli).can,
    dinlenme: 0,
    gucKademeleri: Array.from({ length: GUC_SAYISI }, () => 1),
  };
}

/**
 * Yarenin verilen sıradaki gücünün hasar çarpanı: evrim kademesinin çarpanı
 * ile gücün kendi kademesinin çarpanının çarpımı.
 */
export function gucCarpani(birey: YarenBireyi, sira: number): number {
  return kademe(birey.tur, birey.seviye).guc * kademeCarpani(birey.gucKademeleri[sira] ?? 1);
}

/** Bu seviyeden bir sonrakine geçmek için gereken deneyim. */
export function gerekenDeneyim(seviye: number): number {
  return 15 + 10 * seviye;
}

/**
 * Yarene deneyim verir; yeterse seviye atlatır. Seviye atlayınca azami can
 * artar, artan kadar can da eklenir. Kaç seviye atladığını döndürür.
 */
export function deneyimEkle(birey: YarenBireyi, miktar: number): number {
  if (miktar <= 0 || birey.seviye >= AZAMI_SEVIYE) return 0;
  birey.deneyim += miktar;
  let atlanan = 0;
  while (birey.seviye < AZAMI_SEVIYE && birey.deneyim >= gerekenDeneyim(birey.seviye)) {
    birey.deneyim -= gerekenDeneyim(birey.seviye);
    const onceki = azamiCan(birey);
    birey.seviye++;
    if (birey.can > 0) birey.can += azamiCan(birey) - onceki;
    atlanan++;
  }
  if (birey.seviye >= AZAMI_SEVIYE) birey.deneyim = 0;
  return atlanan;
}

/** Bir dövüşün kazandırdığı deneyim. Yenilmek de geliştirir, ama daha az. */
export function dovusDeneyimi(rakipSeviyesi: number, sonuc: DovusSonucu): number {
  const taban = 8 + 5 * rakipSeviyesi;
  if (sonuc === "yakaladi") return Math.round(taban * 1.5);
  if (sonuc === "kaybetti") return Math.round(taban * 0.35);
  return taban;
}

/** Yarenin canını azaltır. Bayılırsa dinlenmeye alır ve true döndürür. */
export function hasarUygula(birey: YarenBireyi, miktar: number): boolean {
  if (birey.can <= 0) return false;
  birey.can = Math.max(0, birey.can - Math.max(0, miktar));
  if (birey.can > 0) return false;
  birey.dinlenme = DINLENME_SURESI;
  return true;
}

export function dovusebilirMi(birey: YarenBireyi): boolean {
  return birey.dinlenme <= 0 && birey.can > 0;
}

/**
 * Dövüş dışında geçen süreyi işler: bayılmış yaren dinlenir, yaralı yarenin
 * canı yavaşça dolar. Ocağın yanında ikisi de hızlanır.
 */
export function zamanGecir(birey: YarenBireyi, dt: number, ocakta: boolean): void {
  const hiz = ocakta ? OCAK_CARPANI : 1;
  const azami = azamiCan(birey);
  if (birey.dinlenme > 0) {
    birey.dinlenme = Math.max(0, birey.dinlenme - dt * hiz);
    if (birey.dinlenme === 0) birey.can = Math.max(birey.can, Math.round(azami * DINLENME_SONRASI_CAN));
    return;
  }
  if (birey.can < azami) birey.can = Math.min(azami, birey.can + azami * IYILESME_HIZI * hiz * dt);
}

/** Canı tamamen doldurur ve dinlenmeyi bitirir (şifa meyvesi). */
export function iyilestir(birey: YarenBireyi): void {
  birey.dinlenme = 0;
  birey.can = azamiCan(birey);
}
