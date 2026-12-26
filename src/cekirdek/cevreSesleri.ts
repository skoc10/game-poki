import type { Arazi } from "../dunya/arazi";
import { ruzgar } from "../dunya/hava";
import { kistir, yumusakAdim } from "./matematik";
import { ses } from "./ses";

/** Denizin sesi en çok bu uzaklıktan duyulur (metre). */
const DENIZ_DUYULMASI = 60;
/** Çevrenin yeniden dinlendiği aralık (saniye). */
const ARALIK = 0.4;

/**
 * Doğanın sesleri: kıyıya yaklaştıkça yükselen dalga, yaprakları hışırdatan
 * rüzgâr, gündüz kuşlar ve martılar, gece cırcır böcekleri.
 */
export class CevreSesleri {
  private sayac = 0;
  private kus = 3;
  private bocek = 1;

  constructor(private readonly arazi: Arazi) {}

  /**
   * @param kulak Kameranın yeri.
   * @param gece 0 gündüz, 1 gece.
   * @param denizde Eğitmen salda mı; su salın tomruklarını yalar.
   */
  guncelle(dt: number, kulak: { x: number; y: number; z: number }, gece: number, denizde: boolean): void {
    this.sayac -= dt;
    this.kus -= dt;
    this.bocek -= dt;
    if (this.sayac > 0) return;
    this.sayac = ARALIK;

    const kiyi = denizde ? 0 : this.denizeUzaklik(kulak.x, kulak.z);
    const yukseklik = kistir(1 - (kulak.y - 8) / 50, 0.15, 1);
    const deniz = (1 - yumusakAdim(4, DENIZ_DUYULMASI, kiyi)) * yukseklik;
    ses.cevre(deniz * (denizde ? 0.55 : 1), ruzgar.siddet * (denizde ? 0.75 : 0.4));

    const karada = this.arazi.yukseklik(kulak.x, kulak.z) > 0.5 && !denizde;
    if (this.kus <= 0) {
      this.kus = 2.5 + Math.random() * 6;
      const aci = Math.random() * Math.PI * 2;
      const uzaklik = 8 + Math.random() * 18;
      const x = kulak.x + Math.sin(aci) * uzaklik;
      const z = kulak.z + Math.cos(aci) * uzaklik;
      if (gece < 0.4) ses.konumda(x, z, () => (deniz > 0.55 && Math.random() < 0.6 ? ses.marti() : karada && ses.kus()));
      else if (gece > 0.7 && karada && Math.random() < 0.3) ses.konumda(x, z, () => ses.baykus());
    }
    if (this.bocek <= 0 && gece > 0.5 && karada) {
      this.bocek = 0.9 + Math.random() * 0.8;
      ses.konumda(kulak.x + (Math.random() - 0.5) * 24, kulak.z + (Math.random() - 0.5) * 24, () => ses.circir());
    }
  }

  /** En yakın derin suya kabaca uzaklık: çevrede sekiz yöne, artan adımlarla bakılır. */
  private denizeUzaklik(x: number, z: number): number {
    for (const uzaklik of [0, 6, 14, 24, 38, DENIZ_DUYULMASI]) {
      for (let i = 0; i < 8; i++) {
        const aci = (i / 8) * Math.PI * 2;
        if (this.arazi.suDerinligi(x + Math.sin(aci) * uzaklik, z + Math.cos(aci) * uzaklik) > 1.2) return uzaklik;
      }
    }
    return Infinity;
  }
}
