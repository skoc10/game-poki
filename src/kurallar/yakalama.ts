import { kistir } from "../cekirdek/matematik";
import type { Mizac } from "../veri/yarenler";

/** Yırtıcı yarenin canı bu oranın üstündeyken Yuva Kristali'ni her zaman kırar. */
export const YIRTICI_ESIGI = 0.4;
/** Dev yaren ancak canı bu oranın altına inince kristale sığar. */
export const DEV_ESIGI = 0.3;
/** Ne kadar zayıflatılırsa zayıflatılsın tutma olasılığı bunu geçmez. */
export const AZAMI_OLASILIK = 0.95;

const MIZAC_CARPANI: Record<Mizac, number> = {
  baslangic: 1,
  uysal: 1.15,
  urkek: 1,
  inatci: 0.8,
  yirtici: 0.85,
  dev: 0.6,
};

export interface YakalamaGirdisi {
  /** Yabanıl yarenin canının azami canına oranı (0..1). */
  canOrani: number;
  /** Yabanıl yarenin seviyesi. */
  seviye: number;
  /** Oyuncunun yoldaşının seviyesi. */
  yoldasSeviyesi: number;
  mizac: Mizac;
}

/** Yırtıcı ya da dev yaren bu canla kristali kırıp çıkar mı? */
export function kristaliKirarMi(mizac: Mizac, canOrani: number): boolean {
  if (mizac === "dev") return canOrani > DEV_ESIGI;
  return mizac === "yirtici" && canOrani > YIRTICI_ESIGI;
}

/**
 * Atılan Yuva Kristali'nin yareni tutma olasılığı (0..1). Can azaldıkça
 * artar; yaren yoldaştan yüksek seviyedeyse azalır.
 */
export function yakalamaOlasiligi(girdi: YakalamaGirdisi): number {
  const canOrani = kistir(girdi.canOrani, 0, 1);
  if (kristaliKirarMi(girdi.mizac, canOrani)) return 0;
  const taban = 0.05 + 0.9 * Math.pow(1 - canOrani, 1.3);
  const fark = girdi.seviye - girdi.yoldasSeviyesi;
  const seviyeCarpani = fark > 0 ? Math.max(0.35, 1 - 0.1 * fark) : 1;
  return kistir(taban * seviyeCarpani * MIZAC_CARPANI[girdi.mizac], 0, AZAMI_OLASILIK);
}
