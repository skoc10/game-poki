/**
 * Tohumlu rastgele sayı üreteci (mulberry32).
 * Aynı tohum her zaman aynı diziyi verir; dünya her açılışta aynı kurulur.
 */
export function rastgeleUret(tohum: number): () => number {
  let durum = tohum >>> 0;
  return () => {
    durum = (durum + 0x6d2b79f5) >>> 0;
    let t = durum;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tam sayı kafes noktasına bağlı, 0 ile 1 arasında sabit bir değer. */
function kafesDegeri(ix: number, iz: number, tohum: number): number {
  let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(tohum, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** 0 ile 1 arasında, yumuşak geçişli 2B değer gürültüsü. */
export function gurultu2B(x: number, z: number, tohum: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = kafesDegeri(ix, iz, tohum);
  const b = kafesDegeri(ix + 1, iz, tohum);
  const c = kafesDegeri(ix, iz + 1, tohum);
  const d = kafesDegeri(ix + 1, iz + 1, tohum);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Birkaç gürültü katmanının toplamı; sonuç 0 ile 1 arasındadır. */
export function katmanliGurultu(x: number, z: number, tohum: number, katman: number): number {
  let toplam = 0;
  let genlik = 0.5;
  let frekans = 1;
  let olcek = 0;
  for (let i = 0; i < katman; i++) {
    toplam += gurultu2B(x * frekans, z * frekans, tohum + i * 101) * genlik;
    olcek += genlik;
    genlik *= 0.5;
    frekans *= 2;
  }
  return toplam / olcek;
}
