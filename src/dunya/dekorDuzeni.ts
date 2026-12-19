import type { ModelKimligi } from "../veri/modeller";
import { SU_SEVIYESI, type Arazi } from "./arazi";
import type { DaireEngel, KutuEngel } from "./carpisma";
import type { ModelOrnegi } from "./modelSahnesi";

/**
 * Elle yerleştirilen süslerin düzeni: Usta Ocağı'nın avlusu ve bostanı, göl
 * kampı, eski taşlar ve gezgin tezgâhı. Görüntüden bağımsızdır; sahneye
 * dizilecek kopyaları ve engelleri buradan hem oyun hem sınamalar alır.
 */

type DekorEngeli =
  /** Bir ya da birkaç daire; `dizi` verilirse merkezler parçanın ön-arka ekseni boyunca bu uzaklıklara dizilir. */
  | { tur: "daire"; r: number; dizi?: readonly number[] }
  /** Eksenlere paralel kutu; yalnızca çeyrek turlarla döndürülmüş parçalar için. */
  | { tur: "kutu"; yariEn: number; yariBoy: number };

export interface DekorParcasi {
  model: ModelKimligi;
  x: number;
  z: number;
  /** Dikey eksen çevresinde dönüş (radyan). */
  donus: number;
  /** Zemine, suda duranlarda su yüzeyine göre yükseklik farkı. */
  yukseklik?: number;
  /** Geniş tabanlı parçalar eğimde havada kalmasın diye bu yarıçaptaki en alçak zemine oturtulur. */
  oturma?: number;
  /** Su yüzeyinde mi duruyor? */
  suda?: boolean;
  engel?: DekorEngeli;
}

/** İçine ağaç, kaya, çiçek gibi şeylerin serpilmediği bölge. */
export interface DekorAlani {
  ad: string;
  x: number;
  z: number;
  r: number;
}

export const DEKOR_ALANLARI: readonly DekorAlani[] = [
  { ad: "avlu çeşmesi", x: 0, z: -10.8, r: 5.6 },
  { ad: "el arabası", x: -7, z: 1, r: 2.2 },
  { ad: "bostan", x: 8.4, z: 5.9, r: 5.4 },
  { ad: "göl kampı", x: 19.2, z: -26, r: 5.2 },
  { ad: "kano", x: 31, z: -31.5, r: 2.6 },
  { ad: "eski taşlar", x: -15, z: 78, r: 6.6 },
  { ad: "gezgin tezgâhı", x: 70.4, z: 34, r: 5.6 },
];

/** Nokta, süslere ayrılmış bir bölgenin içinde (ya da `pay` kadar yakınında) mı? */
export function dekorAlanindaMi(x: number, z: number, pay = 0): boolean {
  return DEKOR_ALANLARI.some((alan) => Math.hypot(x - alan.x, z - alan.z) < alan.r + pay);
}

function daire(r: number, dizi?: readonly number[]): DekorEngeli {
  return { tur: "daire", r, dizi };
}

const CEYREK_TUR = Math.PI / 2;

/** Kapının önü: fenerler, yol ayrımındaki tabela, çeşme ve bankları, evin yanındaki el arabası. */
const AVLU: readonly DekorParcasi[] = [
  { model: "fener", x: -1.7, z: -5.4, donus: 0, engel: daire(0.22) },
  { model: "fener", x: 1.7, z: -5.4, donus: 0, engel: daire(0.22) },
  { model: "tabela", x: -2.2, z: -8.9, donus: 0.35, engel: daire(0.22) },
  { model: "cesme", x: 0, z: -10.8, donus: 0, oturma: 1.4, engel: daire(1.55) },
  { model: "bank", x: 3.1, z: -11.6, donus: 0.25, engel: daire(0.36, [-0.6, 0, 0.6]) },
  { model: "bank", x: -3.1, z: -11.6, donus: -0.25, engel: daire(0.36, [-0.6, 0, 0.6]) },
  { model: "elArabasi", x: -7, z: 1, donus: 0.3, oturma: 0.6, engel: daire(0.62, [-0.6, 0.6]) },
];

/** Evin doğusundaki çitle çevrili bostan; girişi eve bakan batı kenarındadır. */
export const BOSTAN = { x0: 6.2, x1: 10.6, z0: 2.6, z1: 9.2 };

function bostan(): DekorParcasi[] {
  const parcalar: DekorParcasi[] = [];
  const yatay: DekorEngeli = { tur: "kutu", yariEn: 1.1, yariBoy: 0.12 };
  const dikey: DekorEngeli = { tur: "kutu", yariEn: 0.12, yariBoy: 1.1 };
  for (const x of [7.3, 9.5]) {
    parcalar.push({ model: "cit", x, z: BOSTAN.z0, donus: 0, engel: yatay });
    parcalar.push({ model: "cit", x, z: BOSTAN.z1, donus: 0, engel: yatay });
  }
  for (const z of [3.7, 5.9, 8.1]) {
    parcalar.push({ model: "cit", x: BOSTAN.x1, z, donus: CEYREK_TUR, engel: dikey });
    // Batı kenarının ortası açık: bostanın kapısı.
    if (z !== 5.9) parcalar.push({ model: "cit", x: BOSTAN.x0, z, donus: CEYREK_TUR, engel: dikey });
  }

  const tarhlar = [7.2, 8.5, 9.8];
  for (const x of tarhlar) {
    for (const z of [4.2, 6.0, 7.8]) parcalar.push({ model: "tarh", x, z, donus: CEYREK_TUR, yukseklik: 0.01 });
  }
  [3.8, 5.3, 6.8, 8.2].forEach((z, i) => {
    parcalar.push({ model: "balkabagi", x: tarhlar[0]! + (i % 2 ? 0.12 : -0.1), z, donus: i * 1.3 });
  });
  for (let i = 0; i < 7; i++) {
    parcalar.push({ model: i % 2 ? "salgam" : "havuc", x: tarhlar[1]!, z: 3.6 + i * 0.8, donus: i * 0.9 });
  }
  for (let i = 0; i < 6; i++) {
    parcalar.push({ model: "misir", x: tarhlar[2]!, z: 3.7 + i * 0.92, donus: i * 1.1 });
  }
  for (const z of [4.55, 6.05, 7.5]) parcalar.push({ model: "fide", x: tarhlar[0]! + 0.05, z, donus: z });
  return parcalar;
}

/** Göle bakan sırttaki kamp: sönmüş ocak, çadır, oturmalık tomruklar ve kıyıda bir kano. */
const KAMP: readonly DekorParcasi[] = [
  { model: "ocakTaslari", x: 19.6, z: -25.6, donus: 0, yukseklik: -0.03, engel: daire(0.62) },
  { model: "ocakOdunlari", x: 19.6, z: -25.6, donus: 0.6, yukseklik: 0.03 },
  { model: "cadir", x: 17.0, z: -27.2, donus: 1.02, oturma: 1.2, engel: daire(1.25) },
  { model: "tomruk", x: 21.2, z: -24.6, donus: -0.56, yukseklik: -0.04, engel: daire(0.3, [-0.5, 0, 0.5]) },
  { model: "tomruk", x: 20.6, z: -27.4, donus: 1.06, yukseklik: -0.04, engel: daire(0.3, [-0.5, 0, 0.5]) },
  { model: "odunYigini", x: 16.6, z: -24.3, donus: 0.9, yukseklik: -0.05, engel: daire(0.6) },
  { model: "kano", x: 31, z: -31.5, donus: 0.22, suda: true, yukseklik: -0.1 },
];

/** Kuzeybatı yolunun sonundaki eski taşlar: ortada taş halka, çevresinde dikilitaşlar. */
export const ESKI_TASLAR = { x: -15, z: 78 };

function eskiTaslar(): DekorParcasi[] {
  const { x, z } = ESKI_TASLAR;
  const parcalar: DekorParcasi[] = [
    { model: "tasHalka", x, z, donus: 0.4, oturma: 0.8, engel: daire(0.95) },
    // Yolun bittiği yerde, taşlara girişi çerçeveleyen iki sütun.
    { model: "sutun", x: x - 1.7, z: z - 5.4, donus: 0.2, engel: daire(0.5) },
    { model: "sutun", x: x + 1.7, z: z - 5.4, donus: 1.1, engel: daire(0.5) },
  ];
  for (let i = 0; i < 5; i++) {
    const aci = ((10 + i * 72) * Math.PI) / 180;
    parcalar.push({
      model: "dikilitas",
      x: x + Math.cos(aci) * 4.3,
      z: z + Math.sin(aci) * 4.3,
      donus: i * 0.7,
      yukseklik: -0.05,
      engel: daire(0.55),
    });
  }
  return parcalar;
}

/** Doğu yolunun sonundaki gezgin tezgâhları. */
const TEZGAH: readonly DekorParcasi[] = [
  { model: "tezgahYesil", x: 69.5, z: 34.5, donus: 0.37, oturma: 1.0, engel: daire(1.15) },
  { model: "tezgahKirmizi", x: 72.6, z: 33.0, donus: 0.15, oturma: 1.0, engel: daire(1.15) },
  { model: "yukluAraba", x: 66.6, z: 33.4, donus: 1.2, oturma: 0.6, engel: daire(0.62, [-0.6, 0.6]) },
  { model: "fener", x: 71.3, z: 36.3, donus: 0, engel: daire(0.22) },
];

const PARCALAR: readonly DekorParcasi[] = [...AVLU, ...bostan(), ...KAMP, ...eskiTaslar(), ...TEZGAH];

export function dekorParcalari(): readonly DekorParcasi[] {
  return PARCALAR;
}

/** Süslerin çarpışma engelleri. */
export function dekorEngelleri(): { daireler: DaireEngel[]; kutular: KutuEngel[] } {
  const daireler: DaireEngel[] = [];
  const kutular: KutuEngel[] = [];
  for (const parca of PARCALAR) {
    const engel = parca.engel;
    if (!engel) continue;
    if (engel.tur === "kutu") {
      kutular.push({ x: parca.x, z: parca.z, yariEn: engel.yariEn, yariBoy: engel.yariBoy });
      continue;
    }
    // Dönüşü `donus` olan parçanın önü (sin, cos) yönüne bakar.
    for (const uzaklik of engel.dizi ?? [0]) {
      daireler.push({
        x: parca.x + Math.sin(parca.donus) * uzaklik,
        z: parca.z + Math.cos(parca.donus) * uzaklik,
        r: engel.r,
      });
    }
  }
  return { daireler, kutular };
}

function zemin(arazi: Arazi, parca: DekorParcasi): number {
  let y = arazi.yukseklik(parca.x, parca.z);
  const r = parca.oturma ?? 0;
  if (r > 0) {
    for (const [dx, dz] of [
      [r, 0],
      [-r, 0],
      [0, r],
      [0, -r],
    ] as const) {
      y = Math.min(y, arazi.yukseklik(parca.x + dx, parca.z + dz));
    }
  }
  return y;
}

/**
 * Süslerin sahneye dizilecek kopyaları. Suda duranların yüksekliği su
 * yüzeyine göredir; onlar suyla birlikte dalgalanacakları için ayrı verilir.
 */
export function dekorOrnekleri(arazi: Arazi): { karada: ModelOrnegi[]; suda: ModelOrnegi[] } {
  const karada: ModelOrnegi[] = [];
  const suda: ModelOrnegi[] = [];
  for (const parca of PARCALAR) {
    const taban = parca.suda ? SU_SEVIYESI : zemin(arazi, parca);
    const ornek: ModelOrnegi = {
      model: parca.model,
      x: parca.x,
      y: taban + (parca.yukseklik ?? 0),
      z: parca.z,
      donus: parca.donus,
      olcek: 1,
    };
    (parca.suda ? suda : karada).push(ornek);
  }
  return { karada, suda };
}
