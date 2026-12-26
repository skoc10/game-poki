import type { ElementKimligi } from "./elementler";
import type { GucTanimi, YarenTuru } from "./yarenTuru";

/** Bir yarenin dövüşte kullanabileceği güç sayısı. */
export const GUC_SAYISI = 3;
/** İkinci ve üçüncü gücün öğrenildiği seviyeler. */
export const GUC_SEVIYELERI = [6, 12] as const;
/** Bir gücün Güç Özü ile çıkarılabileceği en yüksek kademe. */
export const AZAMI_GUC_KADEMESI = 5;
/** Her kademenin gücün hasarına eklediği oran. */
export const KADEME_KAZANCI = 0.15;

/**
 * Elementlerin ortak güçleri. Her yaren imza gücünün yanında elementinin iki
 * gücünü de öğrenir: biri art arda atılan seri bir saçma, öbürü ağır ve yavaş
 * bir darbe.
 */
const ELEMENT_GUCLERI: Record<ElementKimligi, readonly [GucTanimi, GucTanimi]> = {
  kor: [
    { ad: "Kıvılcım Yağmuru", guc: 6, adet: 3, bekleme: 4, menzil: 11, efekt: { bicim: "diken", renk: [1, 0.6, 0.15], iz: [1, 0.9, 0.4] } },
    { ad: "Alaz Soluğu", guc: 27, bekleme: 10, menzil: 13, efekt: { bicim: "isin", renk: [1, 0.3, 0.08], iz: [1, 0.7, 0.2] } },
  ],
  ayaz: [
    { ad: "Buz Kıymığı", guc: 6, adet: 3, bekleme: 4, menzil: 12, efekt: { bicim: "diken", renk: [0.66, 0.9, 1], iz: [0.95, 0.99, 1] } },
    { ad: "Buz Dikitleri", guc: 26, bekleme: 10, menzil: 12, efekt: { bicim: "yarik", renk: [0.55, 0.85, 1], iz: [1, 1, 1] } },
  ],
  filiz: [
    { ad: "Tohum Saçması", guc: 6, adet: 3, bekleme: 4, menzil: 11, efekt: { bicim: "top", renk: [0.6, 0.78, 0.3], iz: [0.9, 0.96, 0.6] } },
    { ad: "Sarmaşık Baskını", guc: 26, bekleme: 10, menzil: 12, efekt: { bicim: "yarik", renk: [0.3, 0.66, 0.24], iz: [0.72, 0.94, 0.45] } },
  ],
  firtina: [
    { ad: "Şimşek Çakımı", guc: 6, adet: 3, bekleme: 3.6, menzil: 13, efekt: { bicim: "diken", renk: [1, 0.95, 0.5], iz: [1, 1, 0.85] } },
    { ad: "Yıldırım Düşüşü", guc: 26, bekleme: 10, menzil: 13, efekt: { bicim: "yildirim", renk: [0.72, 0.62, 1], iz: [0.95, 0.92, 1] } },
  ],
  dalga: [
    { ad: "Damla Saçması", guc: 6, adet: 3, bekleme: 4, menzil: 12, efekt: { bicim: "top", renk: [0.4, 0.74, 1], iz: [0.88, 0.96, 1] } },
    { ad: "Dev Dalga", guc: 27, bekleme: 10, menzil: 12, efekt: { bicim: "dalga", renk: [0.2, 0.55, 0.95], iz: [0.8, 0.95, 1] } },
  ],
  kaya: [
    { ad: "Çakıl Saçması", guc: 6, adet: 3, bekleme: 4.2, menzil: 10, efekt: { bicim: "top", renk: [0.62, 0.57, 0.5], iz: [0.86, 0.8, 0.68] } },
    { ad: "Yer Yarığı", guc: 28, bekleme: 11, menzil: 12, efekt: { bicim: "yarik", renk: [0.5, 0.46, 0.42], iz: [0.84, 0.78, 0.64] } },
  ],
};

/** Türün bütün güçleri, öğrenildikleri sırayla: imza gücü, seri güç, ağır güç. */
export function turunGucleri(tur: YarenTuru): readonly GucTanimi[] {
  const [seri, agir] = ELEMENT_GUCLERI[tur.element];
  return [tur.guc, { ...seri, seviye: GUC_SEVIYELERI[0] }, { ...agir, seviye: GUC_SEVIYELERI[1] }];
}

/** Verilen seviyedeki yarenin bildiği güç sayısı. */
export function bilinenGucSayisi(seviye: number): number {
  return 1 + GUC_SEVIYELERI.filter((esik) => seviye >= esik).length;
}

/** Güç kademesinin hasar çarpanı: birinci kademede 1. */
export function kademeCarpani(kademe: number): number {
  return 1 + KADEME_KAZANCI * (Math.max(1, kademe) - 1);
}

/** Gücü bir sonraki kademeye çıkarmanın Güç Özü bedeli; son kademedeyse null. */
export function gelistirmeBedeli(kademe: number): number | null {
  return kademe >= AZAMI_GUC_KADEMESI ? null : kademe * 2;
}
