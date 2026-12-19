import { parcayaUzaklik } from "../cekirdek/matematik";

/** Yatay düzlemde daire biçimli engel: ağaç gövdesi, kaya ve benzeri. */
export interface DaireEngel {
  x: number;
  z: number;
  r: number;
}

/** Eksenlere paralel dikdörtgen engel: duvar, sandık ve benzeri. */
export interface KutuEngel {
  x: number;
  z: number;
  /** X ekseni boyunca yarı genişlik. */
  yariEn: number;
  /** Z ekseni boyunca yarı genişlik. */
  yariBoy: number;
}

type Engel = DaireEngel | KutuEngel;

function kutuMu(engel: Engel): engel is KutuEngel {
  return "yariEn" in engel;
}

/** Izgara anahtarının taşmaması için hücre sırasına eklenen kaydırma. */
const KAYDIRMA = 2048;

/**
 * r yarıçaplı daire (cx, cz) noktasındayken engelle çakışıyorsa, daireyi
 * engelin dışına çıkaran itme vektörünü döndürür; çakışmıyorsa null.
 */
function itme(engel: Engel, cx: number, cz: number, r: number): { x: number; z: number } | null {
  if (!kutuMu(engel)) {
    const dx = cx - engel.x;
    const dz = cz - engel.z;
    const enAz = r + engel.r;
    const uzaklikKare = dx * dx + dz * dz;
    if (uzaklikKare >= enAz * enAz) return null;
    const uzaklik = Math.sqrt(uzaklikKare);
    // Tam merkezdeyse sabit bir yöne it.
    if (uzaklik < 1e-6) return { x: enAz, z: 0 };
    const oran = (enAz - uzaklik) / uzaklik;
    return { x: dx * oran, z: dz * oran };
  }

  // Dikdörtgenin daire merkezine en yakın noktası.
  const yakinX = Math.min(engel.x + engel.yariEn, Math.max(engel.x - engel.yariEn, cx));
  const yakinZ = Math.min(engel.z + engel.yariBoy, Math.max(engel.z - engel.yariBoy, cz));
  const dx = cx - yakinX;
  const dz = cz - yakinZ;
  const uzaklikKare = dx * dx + dz * dz;
  if (uzaklikKare >= r * r) return null;

  if (uzaklikKare > 1e-12) {
    const uzaklik = Math.sqrt(uzaklikKare);
    const oran = (r - uzaklik) / uzaklik;
    return { x: dx * oran, z: dz * oran };
  }

  // Merkez dikdörtgenin içinde: en yakın kenardan dışarı çıkar.
  const sola = cx - (engel.x - engel.yariEn);
  const saga = engel.x + engel.yariEn - cx;
  const asagi = cz - (engel.z - engel.yariBoy);
  const yukari = engel.z + engel.yariBoy - cz;
  const enKisa = Math.min(sola, saga, asagi, yukari);
  if (enKisa === sola) return { x: -(sola + r), z: 0 };
  if (enKisa === saga) return { x: saga + r, z: 0 };
  if (enKisa === asagi) return { x: 0, z: -(asagi + r) };
  return { x: 0, z: yukari + r };
}

/**
 * (x0, z0) ile (x1, z1) arasındaki doğru parçası dikdörtgene değiyor mu.
 * Kamerayla oyuncu arasına bir duvarın girip girmediğini anlamak için kullanılır.
 */
export function parcaKutuyuKeserMi(x0: number, z0: number, x1: number, z1: number, kutu: KutuEngel): boolean {
  let giris = 0;
  let cikis = 1;
  const eksenler = [
    [x0, x1 - x0, kutu.x - kutu.yariEn, kutu.x + kutu.yariEn],
    [z0, z1 - z0, kutu.z - kutu.yariBoy, kutu.z + kutu.yariBoy],
  ] as const;
  for (const [bas, fark, alt, ust] of eksenler) {
    if (Math.abs(fark) < 1e-9) {
      // Parça bu eksene dik: aralığın dışındaysa hiç değmez.
      if (bas < alt || bas > ust) return false;
      continue;
    }
    const t0 = (alt - bas) / fark;
    const t1 = (ust - bas) / fark;
    giris = Math.max(giris, Math.min(t0, t1));
    cikis = Math.min(cikis, Math.max(t0, t1));
    if (giris > cikis) return false;
  }
  return true;
}

/**
 * Engelleri hücrelere bölerek saklar; bir noktanın yakınındaki engeller
 * bütün listeyi dolaşmadan bulunur.
 */
export class EngelIzgarasi {
  private readonly hucreler = new Map<number, Engel[]>();
  private adet = 0;

  constructor(private readonly hucreBoyu = 8) {}

  /** Eklenen engel sayısı. */
  get sayi(): number {
    return this.adet;
  }

  /** Daire biçimli engel ekler. */
  ekle(engel: DaireEngel): void {
    this.yerlestir(engel, engel.r, engel.r);
  }

  /** Eksenlere paralel dikdörtgen engel ekler. */
  kutuEkle(engel: KutuEngel): void {
    this.yerlestir(engel, engel.yariEn, engel.yariBoy);
  }

  /**
   * r yarıçaplı bir daireyi (x, z) noktasına koymayı dener; engellerle
   * çakışıyorsa dışarı iter ve düzeltilmiş konumu döndürür.
   */
  cozumle(x: number, z: number, r: number): { x: number; z: number } {
    let cx = x;
    let cz = z;
    // Bir engelden itilen daire komşusuna girebilir; birkaç tur yeterlidir.
    for (let tur = 0; tur < 4; tur++) {
      let itildi = false;
      this.yakindakiler(cx, cz, r, (engel) => {
        const vektor = itme(engel, cx, cz, r);
        if (!vektor) return false;
        cx += vektor.x;
        cz += vektor.z;
        itildi = true;
        return false;
      });
      if (!itildi) break;
    }
    return { x: cx, z: cz };
  }

  /** Dairenin herhangi bir engelle çakışıp çakışmadığı. */
  carpiyorMu(x: number, z: number, r: number): boolean {
    // Tam temas çakışma sayılmaz.
    return this.yakindakiler(x, z, r - 1e-6, (engel) => itme(engel, x, z, r - 1e-6) !== null);
  }

  /** (x0, z0) ile (x1, z1) arasındaki doğru parçası bir engele değiyor mu; görüş hattı için. */
  parcaKesiyorMu(x0: number, z0: number, x1: number, z1: number): boolean {
    const ix0 = this.sira(Math.min(x0, x1));
    const ix1 = this.sira(Math.max(x0, x1));
    const iz0 = this.sira(Math.min(z0, z1));
    const iz1 = this.sira(Math.max(z0, z1));
    for (let iz = iz0; iz <= iz1; iz++) {
      for (let ix = ix0; ix <= ix1; ix++) {
        const liste = this.hucreler.get(this.anahtar(ix, iz));
        if (!liste) continue;
        for (const engel of liste) {
          const kesiyor = kutuMu(engel)
            ? parcaKutuyuKeserMi(x0, z0, x1, z1, engel)
            : parcayaUzaklik(engel.x, engel.z, x0, z0, x1, z1) < engel.r;
          if (kesiyor) return true;
        }
      }
    }
    return false;
  }

  /**
   * Dairenin değdiği hücrelerdeki engelleri dolaşır; `islev` true döndürürse
   * durur ve true döner.
   */
  private yakindakiler(x: number, z: number, r: number, islev: (engel: Engel) => boolean): boolean {
    const x0 = this.sira(x - r);
    const x1 = this.sira(x + r);
    const z0 = this.sira(z - r);
    const z1 = this.sira(z + r);
    for (let iz = z0; iz <= z1; iz++) {
      for (let ix = x0; ix <= x1; ix++) {
        const liste = this.hucreler.get(this.anahtar(ix, iz));
        if (!liste) continue;
        for (const engel of liste) {
          if (islev(engel)) return true;
        }
      }
    }
    return false;
  }

  private yerlestir(engel: Engel, yariEn: number, yariBoy: number): void {
    const x0 = this.sira(engel.x - yariEn);
    const x1 = this.sira(engel.x + yariEn);
    const z0 = this.sira(engel.z - yariBoy);
    const z1 = this.sira(engel.z + yariBoy);
    for (let iz = z0; iz <= z1; iz++) {
      for (let ix = x0; ix <= x1; ix++) {
        const anahtar = this.anahtar(ix, iz);
        const liste = this.hucreler.get(anahtar);
        if (liste) liste.push(engel);
        else this.hucreler.set(anahtar, [engel]);
      }
    }
    this.adet++;
  }

  private sira(deger: number): number {
    return Math.floor(deger / this.hucreBoyu);
  }

  private anahtar(ix: number, iz: number): number {
    return (ix + KAYDIRMA) * (KAYDIRMA * 2) + (iz + KAYDIRMA);
  }
}
