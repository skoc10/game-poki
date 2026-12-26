/**
 * Rüzgâr: bütün dünya aynı rüzgârı paylaşır. Yelkeni iter, ağaçları sallar,
 * bulutları sürükler. Yönü ve gücü ağır ağır değişir.
 */
export interface Ruzgar {
  /** Estiği yön (radyan); 0 iken +Z'ye doğru eser. */
  yon: number;
  /** Gücü (0–1). */
  siddet: number;
}

/** Verilen andaki rüzgâr. */
export function ruzgarHesapla(zaman: number): Ruzgar {
  return {
    yon: 0.9 + Math.sin(zaman * 0.011) * 1.3 + Math.sin(zaman * 0.0047 + 2) * 1.6,
    siddet: 0.5 + Math.sin(zaman * 0.05) * 0.18 + Math.sin(zaman * 0.137 + 1) * 0.12 + Math.sin(zaman * 0.41) * 0.06,
  };
}

/** O anki rüzgâr; zamanı dünya ilerletir. */
export const ruzgar: Ruzgar = ruzgarHesapla(0);
