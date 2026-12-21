import type { Mizac } from "../veri/yarenler";

export interface Nokta {
  x: number;
  z: number;
}

/** Yabanıl yarenlerin içinde dolaştığı daire. */
export interface Alan extends Nokta {
  r: number;
}

/** Sürü üyelerinin birbirine bırakmaya çalıştığı mesafe, yarıçaplarının katı olarak. */
export const SURU_ARALIGI = 3.4;

/** Alanın içinde, kenara çok yaklaşmayan rastgele bir nokta. */
export function dolasmaNoktasi(alan: Alan, rastgele: () => number): Nokta {
  const aci = rastgele() * Math.PI * 2;
  // Karekök, noktaları merkeze yığmadan alana eşit dağıtır.
  const uzaklik = Math.sqrt(rastgele()) * alan.r * 0.85;
  return { x: alan.x + Math.sin(aci) * uzaklik, z: alan.z + Math.cos(aci) * uzaklik };
}

/**
 * Sürü üyesinin öncüye göre duracağı yer. Üyeler öncünün arkasında ve
 * yanlarında, iç içe halkalar halinde dizilir; öncü döndükçe dizilim de döner.
 * @param sira Üyenin sürüdeki sırası; 0 öncüdür.
 */
export function siraYeri(oncu: Nokta & { yon: number }, sira: number, aralik: number): Nokta {
  if (sira <= 0) return { x: oncu.x, z: oncu.z };
  // Her halkada bir öncekinden iki fazla üye durur: 3, 5, 7...
  let halka = 1;
  let onceki = 0;
  while (sira > onceki + halka * 2 + 1) {
    onceki += halka * 2 + 1;
    halka++;
  }
  const halkadaki = halka * 2 + 1;
  const yer = sira - onceki - 1;
  // Halka öncünün arkasındaki yarım daireye yayılır; kimse öncünün önüne geçmez.
  const aci = oncu.yon + Math.PI + ((yer + 0.5) / halkadaki - 0.5) * Math.PI * 0.9;
  const uzaklik = halka * aralik;
  return { x: oncu.x + Math.sin(aci) * uzaklik, z: oncu.z + Math.cos(aci) * uzaklik };
}

/**
 * Üyeyi çok yaklaştığı öbür üyelerden uzaklaştıran itki. Boyu en fazla 1'dir;
 * kimse yakın değilse sıfırdır.
 */
export function ayrilma(ben: Nokta, digerleri: ReadonlyArray<Nokta>, mesafe: number): Nokta {
  let x = 0;
  let z = 0;
  for (const diger of digerleri) {
    const dx = ben.x - diger.x;
    const dz = ben.z - diger.z;
    const uzaklik = Math.hypot(dx, dz);
    if (uzaklik >= mesafe || uzaklik < 1e-6) continue;
    const guc = 1 - uzaklik / mesafe;
    x += (dx / uzaklik) * guc;
    z += (dz / uzaklik) * guc;
  }
  const boy = Math.hypot(x, z);
  return boy > 1 ? { x: x / boy, z: z / boy } : { x, z };
}

/** Tehditten kaçarken gidilecek nokta: alanın, tehdidin ters yanındaki ucu. */
export function kacisNoktasi(alan: Alan, tehdit: Nokta): Nokta {
  const dx = alan.x - tehdit.x;
  const dz = alan.z - tehdit.z;
  const uzaklik = Math.hypot(dx, dz);
  // Tehdit tam ortadaysa herhangi bir yön olur.
  const yonX = uzaklik > 1e-6 ? dx / uzaklik : 1;
  const yonZ = uzaklik > 1e-6 ? dz / uzaklik : 0;
  return { x: alan.x + yonX * alan.r * 0.8, z: alan.z + yonZ * alan.r * 0.8 };
}

/**
 * - sakin: işine bakar.
 * - bak: durup oyuncuya bakar.
 * - kac: uzaklaşır.
 * - saldir: oyuncunun yoldaşına saldırır.
 */
export type Tepki = "sakin" | "bak" | "kac" | "saldir";

/** Ürkek yarenin koşarak gelen oyuncuyu fark ettiği uzaklık (metre). */
export const URKME_MESAFESI = 11;
/** Ürkek yarenin yavaşça yaklaşan oyuncudan kaçtığı uzaklık (metre). */
export const YAKIN_URKME_MESAFESI = 5;
/** Yırtıcının saldırıya geçtiği uzaklık (metre). */
export const SALDIRI_MESAFESI = 8;
/** Yarenlerin oyuncuyu fark edip baktığı uzaklık (metre). */
export const FARK_ETME_MESAFESI = 6;

/** Yabanıl yarenin, verilen uzaklıktaki oyuncuya tepkisi. */
export function tepki(mizac: Mizac, uzaklik: number, oyuncuKosuyor: boolean): Tepki {
  if (mizac === "urkek") {
    if (uzaklik < YAKIN_URKME_MESAFESI || (oyuncuKosuyor && uzaklik < URKME_MESAFESI)) return "kac";
    return uzaklik < URKME_MESAFESI ? "bak" : "sakin";
  }
  if (mizac === "yirtici") {
    if (uzaklik < SALDIRI_MESAFESI) return "saldir";
    return uzaklik < SALDIRI_MESAFESI + 5 ? "bak" : "sakin";
  }
  if (mizac === "inatci" || mizac === "dev") return uzaklik < FARK_ETME_MESAFESI + 2 ? "bak" : "sakin";
  return uzaklik < FARK_ETME_MESAFESI ? "bak" : "sakin";
}
