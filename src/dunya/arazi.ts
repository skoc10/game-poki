import { kistir, parcayaUzaklik, yumusakAdim } from "../cekirdek/matematik";
import { katmanliGurultu } from "../cekirdek/rastgele";
import { DUZLUKLER, MEYDANLAR } from "../veri/yerler";

/** Arazinin bir kenarının uzunluğu (metre). */
export const ARAZI_BOYUTU = 320;
/** Bir kenardaki hücre sayısı. */
export const HUCRE_SAYISI = 160;
/** Bir hücrenin kenar uzunluğu (metre). */
export const HUCRE_BOYU = ARAZI_BOYUTU / HUCRE_SAYISI;
/** Oyuncunun dolaşabildiği alanın yarıçapı; ötesi sınır tepeleridir. */
export const ALAN_YARICAPI = 105;
/** Sınır tepelerinin, alanın kenarından tam yüksekliğine ulaştığı yere kadarki genişliği. */
export const SINIR_TEPESI_GENISLIGI = 50;
/** Su yüzeyinin yüksekliği. */
export const SU_SEVIYESI = 0;
/** Başlangıç meydanının ortası; Usta Ocağı burada durur. */
export const BASLANGIC = { x: 0, z: 0 };
/** Usta Ocağı'nın kapısının önündeki, yolların ayrıldığı nokta. */
export const KAPI_ONU = { x: 0, z: -7 };
/** Deneme alanındaki göl. */
export const GOL = { x: 42, z: -34, r: 19 };

const TOHUM = 20261219;
const BASLANGIC_YUKSEKLIGI = 3;
/** Oba ve arena düzlüklerinin, kenarından doğal araziye kavuştuğu genişlik (metre). */
const DUZLUK_GECISI = 13;
/** Düzlükler en az bu yükseklikte durur; suya yakın yerde de kuru kalırlar. */
const EN_ALCAK_DUZLUK = 1.6;

/** Toprak yollar; her biri art arda gelen noktalardan oluşur. */
const YOLLAR: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  // Kapıdan göle
  [
    [0, -4],
    [KAPI_ONU.x, KAPI_ONU.z],
    [13, -13],
    [25, -21],
  ],
  // Evin batısından dolanıp kuzeye
  [
    [KAPI_ONU.x, KAPI_ONU.z],
    [-9, -5],
    [-12, 10],
    [-21, 44],
    [-15, 72],
  ],
  // Evin doğusundan dolanıp doğuya
  [
    [KAPI_ONU.x, KAPI_ONU.z],
    [9, -5],
    [20, 11],
    [47, 21],
    [72, 41],
  ],
  // Batı yolundan Çayır Arenası'nın kapısına
  [
    [-9, -5],
    [-23, -19],
    [-33.4, -33.4],
  ],
  // Kuzey yolundan Söğütlü Oba'ya
  [
    [-12, 10],
    [-33, 15],
    [-57.5, 12],
  ],
  // Doğu yolundan Yamaç Obası'na
  [
    [47, 21],
    [52, 38],
    [56, 50.5],
  ],
  // Doğu yolundan Sırt Arenası'nın kapısına
  [
    [47, 21],
    [59, 13],
    [67.2, 8.2],
  ],
];

/** Noktanın en yakın toprak yola uzaklığı (metre). */
export function yolUzakligi(x: number, z: number): number {
  let enYakin = Infinity;
  for (const yol of YOLLAR) {
    for (let i = 0; i < yol.length - 1; i++) {
      const a = yol[i]!;
      const b = yol[i + 1]!;
      enYakin = Math.min(enYakin, parcayaUzaklik(x, z, a[0], a[1], b[0], b[1]));
    }
  }
  // Arenaların içi ve köy ateşlerinin çevresi de toprak zemindir.
  for (const meydan of MEYDANLAR) {
    enYakin = Math.min(enYakin, Math.max(0, Math.hypot(x - meydan.x, z - meydan.z) - meydan.r));
  }
  return enYakin;
}

/** Tepeler ve ince dalgalar: düzlükler, göl ve sınır tepeleri eklenmeden önceki arazi. */
function dogalYukseklik(x: number, z: number): number {
  const genisTepeler = (katmanliGurultu(x * 0.011, z * 0.011, TOHUM, 4) - 0.5) * 16;
  const inceDalga = (katmanliGurultu(x * 0.07, z * 0.07, TOHUM + 7, 2) - 0.5) * 1.0;
  return 3.2 + genisTepeler + inceDalga;
}

let duzlukYukseklikleri: readonly number[] | null = null;

/** Her düzlüğün yüksekliği: bulunduğu yerin doğal yüksekliğinin ortalaması. */
function duzlukYuksekligi(sira: number): number {
  duzlukYukseklikleri ??= DUZLUKLER.map(({ x, z, r }) => {
    let toplam = dogalYukseklik(x, z);
    for (let i = 0; i < 6; i++) {
      const aci = (i / 6) * Math.PI * 2;
      toplam += dogalYukseklik(x + Math.sin(aci) * r * 0.6, z + Math.cos(aci) * r * 0.6);
    }
    return Math.max(EN_ALCAK_DUZLUK, toplam / 7);
  });
  return duzlukYukseklikleri[sira]!;
}

/** Arazinin ızgaraya dökülmeden önceki, kesintisiz yükseklik fonksiyonu. */
export function hamYukseklik(x: number, z: number): number {
  let y = dogalYukseklik(x, z);

  // Başlangıç çevresi düz bir meydandır.
  const merkezeUzaklik = Math.hypot(x - BASLANGIC.x, z - BASLANGIC.z);
  const duzluk = 1 - yumusakAdim(10, 34, merkezeUzaklik);
  y = y * (1 - duzluk) + BASLANGIC_YUKSEKLIGI * duzluk;

  // Obalar ve arenalar düz zemine kurulur. Izgara köşeleri de düzlükte kalsın
  // diye düzlük, yarıçapından bir hücre taşar.
  for (let i = 0; i < DUZLUKLER.length; i++) {
    const yer = DUZLUKLER[i]!;
    const uzaklik = Math.hypot(x - yer.x, z - yer.z);
    if (uzaklik >= yer.r + 3 + DUZLUK_GECISI) continue;
    const oran = 1 - yumusakAdim(yer.r + 3, yer.r + 3 + DUZLUK_GECISI, uzaklik);
    y = y * (1 - oran) + duzlukYuksekligi(i) * oran;
  }

  // Göl çukuru.
  const goleUzaklik = Math.hypot(x - GOL.x, z - GOL.z);
  const cukur = 1 - yumusakAdim(GOL.r * 0.4, GOL.r * 1.2, goleUzaklik);
  y = y * (1 - cukur) + (SU_SEVIYESI - 2.4) * cukur;

  // Alanı çevreleyen, dışa doğru ağır ağır yükselen sınır tepeleri.
  const kenar = yumusakAdim(ALAN_YARICAPI - 4, ALAN_YARICAPI + SINIR_TEPESI_GENISLIGI, Math.hypot(x, z));
  y += kenar * kenar * 34;

  return y;
}

/**
 * Yükseklik ızgarası. Görünen arazi ağı bu ızgaradan kurulur; `yukseklik`
 * de aynı üçgenleri kullandığı için karakterlerin ayağı zemine tam oturur.
 */
export class Arazi {
  private readonly koseler: Float32Array;

  constructor() {
    const kenar = HUCRE_SAYISI + 1;
    this.koseler = new Float32Array(kenar * kenar);
    for (let iz = 0; iz < kenar; iz++) {
      for (let ix = 0; ix < kenar; ix++) {
        this.koseler[iz * kenar + ix] = hamYukseklik(Arazi.koseKonumu(ix), Arazi.koseKonumu(iz));
      }
    }
  }

  /** Izgara sırasından dünya koordinatına. */
  static koseKonumu(sira: number): number {
    return sira * HUCRE_BOYU - ARAZI_BOYUTU / 2;
  }

  /** Bir ızgara köşesinin yüksekliği. */
  kose(ix: number, iz: number): number {
    return this.koseler[iz * (HUCRE_SAYISI + 1) + ix]!;
  }

  /** Verilen noktadaki zemin yüksekliği. */
  yukseklik(x: number, z: number): number {
    const gx = kistir((x + ARAZI_BOYUTU / 2) / HUCRE_BOYU, 0, HUCRE_SAYISI - 1e-4);
    const gz = kistir((z + ARAZI_BOYUTU / 2) / HUCRE_BOYU, 0, HUCRE_SAYISI - 1e-4);
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const fx = gx - ix;
    const fz = gz - iz;
    const h00 = this.kose(ix, iz);
    const h10 = this.kose(ix + 1, iz);
    const h01 = this.kose(ix, iz + 1);
    const h11 = this.kose(ix + 1, iz + 1);
    // Her hücre (0,0)-(1,1) köşegeniyle iki üçgene bölünür.
    if (fx >= fz) return h00 + (h10 - h00) * fx + (h11 - h10) * fz;
    return h00 + (h11 - h01) * fx + (h01 - h00) * fz;
  }

  /** Noktadaki su derinliği; kuru yerde 0. */
  suDerinligi(x: number, z: number): number {
    return Math.max(0, SU_SEVIYESI - this.yukseklik(x, z));
  }

  /** Noktadaki eğim: yatayda 1 metrede kaç metre yükseldiği. */
  egim(x: number, z: number): number {
    const adim = HUCRE_BOYU / 2;
    const dx = (this.yukseklik(x + adim, z) - this.yukseklik(x - adim, z)) / (adim * 2);
    const dz = (this.yukseklik(x, z + adim) - this.yukseklik(x, z - adim)) / (adim * 2);
    return Math.hypot(dx, dz);
  }
}
