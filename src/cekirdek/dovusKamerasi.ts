import type { Dunya } from "../dunya/dunya";
import type { DovusAni, HasarOlayi } from "../savas/dovus";
import type { Yaren } from "../varliklar/yaren";
import type { TakipKamerasi } from "./kamera";
import { ses } from "./ses";
import { akis } from "./zamanAkisi";

/** İki sahne arasında en az bu kadar beklenir; dövüş sürekli kesilmesin (saniye). */
const SAHNE_ARALIGI = 9;
/** Başlamış bir sahnenin sonraki çekimleri en geç bu kadar sonra gelir (saniye). */
const SAHNE_OMRU = 5;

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
      this.kamera.cek({
        odak: () => yaren.govdeOrtasi,
        aci: taban + this.yan * this.onAci(yaren, hedef, taban),
        donus: -this.yan * 0.22,
        egim: 0.04,
        uzaklik: this.uzaklik(yaren) * 0.95,
        yaklasma: 0.5,
        sure: 2.2,
      });
      akis.agirCekim(0.6, 1.1);
      return true;
    }
    if (an.tur === "atis" && this.sahneKalan > 0 && an.yol) {
      const yol = an.yol;
      const taban = Math.atan2(hedef.x - yaren.x, hedef.z - yaren.z);
      const ara = Math.hypot(hedef.x - yaren.x, hedef.z - yaren.z);
      // Güç, yolunun yanından izlenir: hem atan hem hedef görünür.
      this.kamera.cek({
        odak: () => {
          const varis = hedef.govdeOrtasi;
          return {
            x: (yol.konum.x + varis.x) / 2,
            y: (yol.konum.y + varis.y) / 2,
            z: (yol.konum.z + varis.z) / 2,
          };
        },
        aci: taban + this.yan * 1.9,
        donus: this.yan * 0.12,
        egim: 0.12,
        uzaklik: Math.max(this.uzaklik(hedef), ara * 0.75 + 1.8),
        yaklasma: 0.8,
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
    this.kamera.cek({
      odak: () => hedef.govdeOrtasi,
      aci: taban + this.yan * 1.75,
      donus: this.yan * 0.35,
      egim: 0.1,
      uzaklik: this.uzaklik(hedef) * 1.12,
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
    this.kamera.cek({
      odak: () => hedef.govdeOrtasi,
      aci: taban + this.yan * 1.45,
      donus: this.yan * 0.42,
      egim: 0.16,
      uzaklik: this.uzaklik(hedef) * 1.2,
      yaklasma: 0.35,
      sure: buyukDarbe ? 2.3 : 1.9,
    });
  }

  /**
   * Yarenin önünden ne kadar yana kayılarak bakılacağı (radyan). Hedef dipte
   * duruyorsa kamera onun gövdesine girmesin diye daha yana, gerekirse arkaya kayılır.
   */
  private onAci(yaren: Yaren, hedef: Yaren, taban: number): number {
    const uzak = this.uzaklik(yaren);
    for (let aci = 0.85; aci < 2.6; aci += 0.15) {
      let acik = true;
      for (const oran of [1, 0.75, 0.5]) {
        const x = yaren.x + Math.sin(taban + this.yan * aci) * uzak * oran;
        const z = yaren.z + Math.cos(taban + this.yan * aci) * uzak * oran;
        if (Math.hypot(x - hedef.x, z - hedef.z) < hedef.yaricap * 1.45 + 0.7) acik = false;
      }
      if (acik) return aci;
    }
    return 2.6;
  }

  /** Yarenin ekrana rahat sığdığı uzaklık. */
  private uzaklik(yaren: Yaren): number {
    return 1.5 + Math.max(yaren.boy * 1.5, yaren.yaricap * 2.7, yaren.onUzanim * 2);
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
