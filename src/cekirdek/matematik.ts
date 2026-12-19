/** Değeri verilen aralığa sıkıştırır. */
export function kistir(deger: number, alt: number, ust: number): number {
  return Math.min(ust, Math.max(alt, deger));
}

/** alt ile ust arasında 0'dan 1'e yumuşak geçiş. */
export function yumusakAdim(alt: number, ust: number, deger: number): number {
  const t = kistir((deger - alt) / (ust - alt), 0, 1);
  return t * t * (3 - 2 * t);
}

/** a ile b arasında doğrusal geçiş. */
export function dogrusal(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** İki açı arasındaki en kısa fark; sonuç -PI ile PI arasındadır. */
export function aciFarki(hedef: number, simdiki: number): number {
  const tam = Math.PI * 2;
  let fark = (hedef - simdiki) % tam;
  if (fark > Math.PI) fark -= tam;
  if (fark < -Math.PI) fark += tam;
  return fark;
}

/**
 * Kare hızından bağımsız yumuşatma katsayısı.
 * `deger += (hedef - deger) * yumusatma(hiz, dt)` biçiminde kullanılır.
 */
export function yumusatma(hiz: number, dt: number): number {
  return 1 - Math.exp(-hiz * dt);
}

/** Bir noktanın (a, b) doğru parçasına yatay düzlemdeki uzaklığı. */
export function parcayaUzaklik(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const boyKare = dx * dx + dz * dz;
  const t = boyKare === 0 ? 0 : kistir(((px - ax) * dx + (pz - az) * dz) / boyKare, 0, 1);
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}
