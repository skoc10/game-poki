import { kistir } from "../cekirdek/matematik";

/** Komutsuz yapılan temel vuruşun güç değeri. */
export const TEMEL_VURUS_GUCU = 4;

export interface HasarGirdisi {
  /** Vuruşun ya da gücün değeri. */
  guc: number;
  /** Saldıranın Saldırısı. */
  saldiri: number;
  /** Savunanın Savunması. */
  savunma: number;
  /** Element çarpanı; verilmezse 1. */
  carpan?: number;
  /** 0 ile 1 arasında rastgele sayı; hasarı yüzde 10 aşağı ya da yukarı oynatır. Verilmezse oynatmaz. */
  oynaklik?: number;
}

/** Hasar = güç × (Saldırı ÷ Savunma) × element çarpanı. En az 1'dir. */
export function hasarHesapla(girdi: HasarGirdisi): number {
  const oynama = 0.9 + 0.2 * (girdi.oynaklik ?? 0.5);
  const ham = girdi.guc * (girdi.saldiri / Math.max(1, girdi.savunma)) * (girdi.carpan ?? 1) * oynama;
  return Math.max(1, Math.round(ham));
}

/** İki temel vuruş arasındaki süre (saniye); hızlı yaren daha sık vurur. */
export function vurusAraligi(hiz: number): number {
  return kistir(1.7 - hiz * 0.05, 0.8, 1.6);
}

/** Dövüşte koşma hızı (metre/saniye). */
export function dovusHizi(hiz: number): number {
  return 3 + hiz * 0.25;
}
