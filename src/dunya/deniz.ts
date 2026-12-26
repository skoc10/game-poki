import { yumusakAdim } from "../cekirdek/matematik";
import { ARAZI_BOYUTU, SU_SEVIYESI, type Arazi } from "./arazi";

/** Denizin yüzeyinde ilerleyen bir dalga dizisi. */
export interface Dalga {
  /** Suyun ortalamadan en çok ne kadar yükseldiği (metre). */
  genlik: number;
  /** İki tepe arasındaki uzaklık (metre). */
  boy: number;
  /** İlerlediği yön (birim). */
  yonX: number;
  yonZ: number;
}

/**
 * Birbirine uymayan dört dalga üst üste binince yüzey hiç kendini yinelemez.
 * Hem suyun görünen ağı hem de salın ve yüzen yarenlerin yüksekliği buradan
 * hesaplanır; ikisi ayrılsa sal suya gömülür ya da havada kalırdı.
 */
export const DALGALAR: readonly Dalga[] = [
  { genlik: 0.2, boy: 31, yonX: 0.8, yonZ: 0.6 },
  { genlik: 0.11, boy: 17, yonX: -0.447, yonZ: 0.894 },
  { genlik: 0.07, boy: 9.5, yonX: 0.95, yonZ: -0.312 },
  { genlik: 0.035, boy: 5.2, yonX: 0.196, yonZ: 0.981 },
];

/** Dalganın birim uzunluktaki açısı (radyan/metre). */
export function dalgaSayisi(dalga: Dalga): number {
  return (Math.PI * 2) / dalga.boy;
}

/** Dalganın saniyedeki açısı; derin suda uzun dalga hızlı gider. */
export function dalgaHizi(dalga: Dalga): number {
  return Math.sqrt(9.81 * dalgaSayisi(dalga)) * 0.8;
}

/** Sığ suda dalganın ne kadarının kaldığı: kıyıda çırpıntı, açıkta tam dalga. */
export function sigPayi(derinlik: number): number {
  return 0.1 + 0.9 * yumusakAdim(0.3, 6, derinlik);
}

/** Deniz yüzeyinin ortalamadan farkı (metre). */
export function dalgaYuksekligi(x: number, z: number, zaman: number, derinlik: number): number {
  let toplam = 0;
  for (const dalga of DALGALAR) {
    const k = dalgaSayisi(dalga);
    toplam += dalga.genlik * Math.sin((x * dalga.yonX + z * dalga.yonZ) * k - dalgaHizi(dalga) * zaman);
  }
  return toplam * sigPayi(derinlik);
}

/** O anki deniz: zamanı dünya ilerletir, yüzen her şey yüksekliği buradan sorar. */
export const deniz = {
  zaman: 0,
  /** Verilen noktada su yüzeyinin yüksekliği. */
  yuzey(x: number, z: number, derinlik: number): number {
    return SU_SEVIYESI + dalgaYuksekligi(x, z, this.zaman, derinlik);
  },
};

/** Suyu yararak giden (sal ya da yüzen binek); ardında köpüklü bir iz bırakır. Hızı 0 ise iz yoktur. */
export const suIzi = { x: 0, z: 0, yon: 0, hiz: 0, en: 1.2 };

/** Açık deniz haritasının bir karesinin kenarı (metre). */
const KARE = 4;
/** Sal bu derinlikten sığ suda yüzemez (metre). */
export const SAL_DERINLIGI = 0.55;

/**
 * Hangi suların açık denize bağlı olduğu: göle ve çukurlara indirilen sal bir
 * yere gidemez, bu yüzden sal yalnızca açık denize indirilir.
 */
export class AcikDeniz {
  private readonly kenar = Math.floor(ARAZI_BOYUTU / KARE);
  private readonly bagli: Uint8Array;

  constructor(arazi: Arazi) {
    const { kenar } = this;
    this.bagli = new Uint8Array(kenar * kenar);
    const orta = (sira: number): number => (sira + 0.5) * KARE - ARAZI_BOYUTU / 2;
    const derin = (sira: number): boolean =>
      arazi.suDerinligi(orta(sira % kenar), orta(Math.floor(sira / kenar))) >= SAL_DERINLIGI;
    // Haritanın köşesi her zaman denizdir; su oradan komşudan komşuya yayılır.
    const sirada = [0];
    this.bagli[0] = 1;
    while (sirada.length > 0) {
      const sira = sirada.pop()!;
      const ix = sira % kenar;
      const iz = Math.floor(sira / kenar);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const x = ix + dx;
        const z = iz + dz;
        if (x < 0 || z < 0 || x >= kenar || z >= kenar) continue;
        const komsu = z * kenar + x;
        if (this.bagli[komsu] || !derin(komsu)) continue;
        this.bagli[komsu] = 1;
        sirada.push(komsu);
      }
    }
  }

  /** Nokta, açık denize salla gidilebilen bir suda mı. */
  denizdeMi(x: number, z: number): boolean {
    const ix = Math.floor((x + ARAZI_BOYUTU / 2) / KARE);
    const iz = Math.floor((z + ARAZI_BOYUTU / 2) / KARE);
    if (ix < 0 || iz < 0 || ix >= this.kenar || iz >= this.kenar) return true;
    return this.bagli[iz * this.kenar + ix] === 1;
  }
}
