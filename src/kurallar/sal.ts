import { kistir } from "../cekirdek/matematik";

/** Bir salı yapmak için gereken odun. */
export const SAL_ODUNU = 6;
/** Ağacın dibindeki kuru daldan ve kütükten çıkan odun. */
export const AGAC_ODUNU = 1;
export const KUTUK_ODUNU = 2;
/** Odunu alınan ağacın dibine yeni dal düşene kadar geçen süre (saniye). */
export const DAL_SURESI = 120;
/** Salın parçalarının bağlanıp suya hazır olması (saniye). */
export const YAPIM_SURESI = 3.6;

/** Kürekle ve yelkenle gidiş hızı (metre/saniye). */
export const KUREK_HIZI = 4.2;
export const YELKEN_HIZI = 8.6;
/** Karada yürüyen yaren bundan iriyse sala sığmaz (metre). */
const GUVERTE_BOYU = 1.9;
const GUVERTE_YARICAPI = 0.95;

/** Eğitmenin yanındaki yaren denize nasıl gelir. */
export type DenizYolu =
  /** Güverteye oturur. */
  | "guverte"
  /** Yanı sıra yüzer ya da uçar. */
  | "yaninda"
  /** Sığmaz; kristalinde bekler. */
  | "kristal";

export function denizYolu(yasam: "kara" | "su" | "hava", boy: number, yaricap: number): DenizYolu {
  if (yasam !== "kara") return "yaninda";
  return boy <= GUVERTE_BOYU && yaricap <= GUVERTE_YARICAPI ? "guverte" : "kristal";
}

/** Rüzgârın yelkene etkisi: arkadan eserse iter, karşıdan eserse yavaşlatır. */
export function ruzgarCarpani(yon: number, ruzgarYonu: number): number {
  return 1 + Math.cos(yon - ruzgarYonu) * 0.22;
}

/** Rüzgârın sala göre nereden estiği. */
export function ruzgarYazisi(yon: number, ruzgarYonu: number): string {
  const uyum = Math.cos(yon - ruzgarYonu);
  return uyum > 0.5 ? "rüzgâr arkadan" : uyum < -0.5 ? "rüzgâr karşıdan" : "rüzgâr yandan";
}

export interface SalDurumu {
  /** Pruvanın baktığı yön (radyan) ve gidiş hızı (metre/saniye). */
  yon: number;
  hiz: number;
}

/**
 * Salın dümenini ve hızını bir adım ilerletir. Sal olduğu yerde dönemez gibi
 * ağırdır: önce pruvası döner, hız pruvanın baktığı yönde birikir.
 * @param istekYonu Gidilmek istenen yön; dümen boştaysa null.
 */
export function salIlerlet(
  sal: SalDurumu,
  dt: number,
  istekYonu: number | null,
  yelkenli: boolean,
  ruzgarYonu: number,
): SalDurumu {
  let { yon, hiz } = sal;
  let hedefHiz = 0;
  if (istekYonu !== null) {
    let fark = (istekYonu - yon) % (Math.PI * 2);
    if (fark > Math.PI) fark -= Math.PI * 2;
    if (fark < -Math.PI) fark += Math.PI * 2;
    const azamiDonus = (0.75 + kistir(hiz / YELKEN_HIZI, 0, 1) * 0.55) * dt;
    yon += kistir(fark, -azamiDonus, azamiDonus);
    // Ters yöne gitmek için önce döner; o sırada az yol alır.
    const uyum = kistir((Math.cos(fark) + 0.35) / 1.35, 0.12, 1);
    hedefHiz = (yelkenli ? YELKEN_HIZI * ruzgarCarpani(yon, ruzgarYonu) : KUREK_HIZI) * uyum;
  }
  const ivme = hedefHiz > hiz ? 0.75 : 0.55;
  hiz += (hedefHiz - hiz) * (1 - Math.exp(-ivme * dt));
  return { yon, hiz: hiz < 0.02 && hedefHiz === 0 ? 0 : hiz };
}
