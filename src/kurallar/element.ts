import { ELEMENT_CARKI, type ElementKimligi } from "../veri/elementler";

export const GUCLU_CARPANI = 1.5;
export const ZAYIF_CARPANI = 0.67;

export type ElementIliskisi = "guclu" | "zayif" | "notr";

/** Saldıranın elementi, savunanın elementine karşı ne durumda? */
export function elementIliskisi(saldiran: ElementKimligi, savunan: ElementKimligi): ElementIliskisi {
  const adet = ELEMENT_CARKI.length;
  const fark = (ELEMENT_CARKI.indexOf(savunan) - ELEMENT_CARKI.indexOf(saldiran) + adet) % adet;
  if (fark === 1 || fark === 2) return "guclu";
  if (fark === adet - 1 || fark === adet - 2) return "zayif";
  return "notr";
}

/** Hasara uygulanacak element çarpanı: güçlüyse 1,5; zayıfsa 0,67; değilse 1. */
export function elementCarpani(saldiran: ElementKimligi, savunan: ElementKimligi): number {
  const iliski = elementIliskisi(saldiran, savunan);
  if (iliski === "guclu") return GUCLU_CARPANI;
  if (iliski === "zayif") return ZAYIF_CARPANI;
  return 1;
}
