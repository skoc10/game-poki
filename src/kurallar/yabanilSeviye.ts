import { AZAMI_SEVIYE } from "./birey";

/** Yabanıl yarenin yaşıtlarından genç ya da yaşlı doğma olasılığı. */
export const GENC_OLASILIGI = 0.18;
export const YASLI_OLASILIGI = 0.2;

/**
 * Yabanıl yarenin doğduğu seviye. Çoğu, yaşam alanının seviye aralığındadır;
 * ama kimi yavrudur (2–4 seviye düşük), kimi yaşlıdır (3–7 seviye yüksek).
 * Böylece aynı sürüde oyuncunun yareninden zayıf da, ondan güçlü de bulunur.
 *
 * @param zar Aralık içindeki seviyeyi seçen rastgele sayı (0..1).
 * @param sapmaZari Genç, yaşıt ya da yaşlı olacağını seçen rastgele sayı (0..1).
 */
export function yabanilSeviye(enAz: number, enCok: number, zar: number, sapmaZari: number): number {
  let seviye = enAz + Math.floor(zar * (enCok - enAz + 1));
  if (sapmaZari < GENC_OLASILIGI) {
    seviye -= 2 + Math.floor((sapmaZari / GENC_OLASILIGI) * 3);
  } else if (sapmaZari >= 1 - YASLI_OLASILIGI) {
    seviye += 3 + Math.floor(((sapmaZari - (1 - YASLI_OLASILIGI)) / YASLI_OLASILIGI) * 5);
  }
  return Math.min(AZAMI_SEVIYE, Math.max(1, seviye));
}

/** İki yarenin seviye farkını oyuncuya anlatan kısa söz. */
export function seviyeFarkiYazisi(yabanil: number, yoldas: number): string {
  const fark = yabanil - yoldas;
  if (fark === 0) return "Yoldaşınla aynı seviyede";
  const miktar = `${Math.abs(fark)} seviye`;
  if (fark >= 5) return `Yoldaşından ${miktar} yüksek — çok güçlü`;
  if (fark > 0) return `Yoldaşından ${miktar} yüksek`;
  if (fark <= -5) return `Yoldaşından ${miktar} düşük — kolay rakip`;
  return `Yoldaşından ${miktar} düşük`;
}
