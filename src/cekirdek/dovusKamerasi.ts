import type { Dunya } from "../dunya/dunya";
import type { DovusAni, HasarOlayi } from "../savas/dovus";
import type { Yaren } from "../varliklar/yaren";
import type { TakipKamerasi } from "./kamera";
import { kadrajOlc, type Doluluk } from "../kurallar/kadraj";
import { kistir, parcayaUzaklik } from "./matematik";
import { ses } from "./ses";
import { akis } from "./zamanAkisi";

/** İki sahne arasında en az bu kadar beklenir; dövüş sürekli kesilmesin (saniye). */
const SAHNE_ARALIGI = 9;
/** Başlamış bir sahnenin sonraki çekimleri en geç bu kadar sonra gelir (saniye). */
const SAHNE_OMRU = 5;

/** Tek yarenin gösterildiği çekimde ekranın ne kadarını kapladığı. */
const YAKIN_CEKIM: Doluluk = { yatay: 0.62, dikey: 0.58 };

/** "tam": büyük güçler kendi kamera açısıyla gösterilir. "kisa": kamera oyuncuda kalır. */
export type SahneAyari = "tam" | "kisa";

/**
 * Dövüşün yönetmeni: büyük güç toplanırken, yola çıkarken, çarparken ve bir
 * yaren bayılırken kamera açısını ve zamanın akışını seçer. Kamera her zaman
 * iki yareni birleştiren çizginin aynı yanında kalır; yönler karışmaz.
 */
export class DovusKamerasi {
  ayar: SahneAyari = "tam";
  /** Süren sahnede kameranın durduğu yan: 1 ya da -1. */
  private yan = 1;
  private bekleme = 0;
  private sahneKalan = 0;

  constructor(
    private readonly kamera: TakipKamerasi,
    private readonly dunya: Dunya,
  ) {}

  /** @param gercekDt Karenin gerçek süresi; ağır çekimden etkilenmez. */
  guncelle(gercekDt: number): void {
    this.bekleme = Math.max(0, this.bekleme - gercekDt);
    this.sahneKalan = Math.max(0, this.sahneKalan - gercekDt);
  }

  /** Dövüşün özel anını gösterir; sahne başladıysa true döner. */
  an(an: DovusAni): boolean {
    const { yaren, hedef } = an;
    if (an.tur === "toplama") {
      if (this.ayar === "kisa" || this.bekleme > 0) return false;
      this.bekleme = SAHNE_ARALIGI;
      this.sahneKalan = SAHNE_OMRU;
      this.yanSec(yaren, hedef);
      // Gücünü toplayan yarene alçaktan, önünden bakılır; ağır ağır çevresinde dönülür.
      const taban = Math.atan2(hedef.x - yaren.x, hedef.z - yaren.z);
      const uzak = this.uzaklik(yaren);
      this.kamera.cek({
        odak: () => yaren.govdeOrtasi,
        aci: taban + this.yan * this.acikAci(yaren, hedef, taban, 0.75, uzak),
        donus: this.yan * 0.16,
        egim: this.egim(yaren),
        uzaklik: uzak,
        yaklasma: 0.5,
        sure: 2.2,
      });
      akis.agirCekim(0.6, 1.1);
      return true;
    }
    if (an.tur === "atis" && this.sahneKalan > 0 && an.yol) {
      const yol = an.yol;
      const taban = Math.atan2(hedef.x - yaren.x, hedef.z - yaren.z);
      // Güç, yolunun yanından izlenir: hem atan hem hedef baştan sona görünür.
      const aci = taban + this.yan * 1.75;
      const kadraj = kadrajOlc([yaren.kadrajGovdesi, hedef.kadrajGovdesi], aci + Math.PI, 0.14, this.kamera.mercek);
      this.kamera.cek({
        odak: () => {
          // Bakış, gücün peşinden hafifçe hedefe kayar.
          const t = 0.25;
          return {
            x: kadraj.x + (yol.konum.x - kadraj.x) * t,
            y: kadraj.y + (yol.konum.y - kadraj.y) * t,
            z: kadraj.z + (yol.konum.z - kadraj.z) * t,
          };
        },
        aci,
        donus: this.yan * 0.12,
        egim: 0.14,
        uzaklik: kadraj.uzaklik,
        yaklasma: 0.5,
        sure: 1.8,
      });
      akis.agirCekim(0.55, 0.7);
      return true;
    }
    return false;
  }

  /** Büyük gücün çarptığı an: ağır çekimde etkisi görünür. Kendi sahnesini kurduysa true döner. */
  carpma(olay: HasarOlayi, saldiran: Yaren): boolean {
    if (!olay.buyuk || this.sahneKalan <= 0) return false;
    this.sahneKalan = 0;
    const hedef = olay.hedef;
    const taban = Math.atan2(hedef.x - saldiran.x, hedef.z - saldiran.z);
    const uzak = this.uzaklik(hedef) * 1.1;
    // Darbeyi yiyenin yüzü görünsün diye kamera saldırana yakın yandan bakar.
    this.kamera.cek({
      odak: () => hedef.govdeOrtasi,
      aci: taban + this.yan * this.acikAci(hedef, saldiran, taban, 2.15, uzak),
      donus: -this.yan * 0.3,
      egim: this.egim(hedef) + 0.05,
      uzaklik: uzak,
      yaklasma: 0.6,
      sure: 1.35,
    });
    akis.don(0.09);
    akis.agirCekim(olay.carpan > 1 ? 0.12 : 0.17, olay.carpan > 1 ? 1.05 : 0.8);
    ses.agirCekim();
    return true;
  }

  /** Bir yaren bayılırken: en uzun ağır çekim, kamera düşenin çevresinde döner. */
  bayilma(hedef: Yaren, saldiran: Yaren, buyukDarbe: boolean): void {
    if (this.sahneKalan <= 0) this.yanSec(saldiran, hedef);
    this.sahneKalan = 0;
    this.bekleme = Math.max(this.bekleme, 3);
    akis.don(0.1);
    akis.agirCekim(0.14, buyukDarbe ? 1.5 : 1.15);
    ses.agirCekim();
    if (this.ayar === "kisa") {
      const orta = hedef.govdeOrtasi;
      this.kamera.vurgula(orta.x, orta.y, orta.z, 1.5);
      return;
    }
    const taban = Math.atan2(hedef.x - saldiran.x, hedef.z - saldiran.z);
    const uzak = this.uzaklik(hedef) * 1.25;
    this.kamera.cek({
      odak: () => hedef.govdeOrtasi,
      aci: taban + this.yan * this.acikAci(hedef, saldiran, taban, 1.95, uzak),
      donus: -this.yan * 0.3,
      egim: this.egim(hedef) + 0.12,
      uzaklik: uzak,
      yaklasma: 0.35,
      sure: buyukDarbe ? 2.3 : 1.9,
    });
  }

  /**
   * İstenen açıya en yakın, önü açık açı (saldırandan hedefe giden yöne göre, radyan).
   * Öbür yaren, ağaç ya da tepe araya giriyorsa kamera çizginin aynı yanında kayar.
   */
  private acikAci(yaren: Yaren, obur: Yaren, taban: number, istenen: number, uzak: number): number {
    const orta = yaren.govdeOrtasi;
    for (let kayma = 0; kayma <= 1.5; kayma += 0.15) {
      for (const yon of kayma === 0 ? [0] : [1, -1]) {
        const aci = istenen + yon * kayma;
        if (aci < 0.35 || aci > 2.8) continue;
        const sx = Math.sin(taban + this.yan * aci);
        const sz = Math.cos(taban + this.yan * aci);
        const x = yaren.x + sx * uzak;
        const z = yaren.z + sz * uzak;
        const pay = Math.min(uzak * 0.9, yaren.yaricap + 0.3);
        const x0 = yaren.x + sx * pay;
        const z0 = yaren.z + sz * pay;
        if (parcayaUzaklik(obur.x, obur.z, x, z, x0, z0) < Math.max(obur.yaricap * 1.35, obur.kadrajGovdesi.en) + 0.6) continue;
        if (this.dunya.engeller.parcaKesiyorMu(x, z, x0, z0)) continue;
        if (this.dunya.arazi.yukseklik(x, z) > orta.y + 0.8) continue;
        return aci;
      }
    }
    return istenen;
  }

  /** Yarenin ekrana, hamlesine de yer kalacak biçimde sığdığı uzaklık. */
  private uzaklik(yaren: Yaren): number {
    return Math.max(2, kadrajOlc([yaren.kadrajGovdesi], 0, 0.1, this.kamera.mercek, YAKIN_CEKIM).uzaklik);
  }

  /** Dev yarene ayaklarının dibinden, küçüğe otların üstünden bakılır (radyan). */
  private egim(yaren: Yaren): number {
    return 0.16 - 0.18 * kistir((yaren.boy - 0.6) / 2.4, 0, 1);
  }

  /** Çizginin hangi yanında durulacağı: önü açık olan, ikisi de açıksa oyuncunun kamerasına yakın olan. */
  private yanSec(saldiran: Yaren, hedef: Yaren): void {
    const dx = hedef.x - saldiran.x;
    const dz = hedef.z - saldiran.z;
    const taban = Math.atan2(dx, dz);
    const { x: kx, z: kz } = this.kamera.kamera.position;
    const ortaX = (saldiran.x + hedef.x) / 2;
    const ortaZ = (saldiran.z + hedef.z) / 2;
    // Kamera, saldırandan hedefe bakınca sağda mı solda mı?
    const yakinYan = (kx - ortaX) * dz - (kz - ortaZ) * dx >= 0 ? 1 : -1;
    const acikMi = (yan: number): boolean => {
      const uzak = this.uzaklik(hedef) + 1;
      return [saldiran, hedef].every((yaren) => {
        const aci = taban + yan * 1.5;
        const x = yaren.x + Math.sin(aci) * uzak;
        const z = yaren.z + Math.cos(aci) * uzak;
        const pay = yaren.yaricap + 0.3;
        return (
          this.dunya.arazi.yukseklik(x, z) < yaren.govdeOrtasi.y + 1.2 &&
          !this.dunya.engeller.parcaKesiyorMu(x, z, yaren.x + Math.sin(aci) * pay, yaren.z + Math.cos(aci) * pay)
        );
      });
    };
    this.yan = !acikMi(yakinYan) && acikMi(-yakinYan) ? -yakinYan : yakinYan;
  }
}
