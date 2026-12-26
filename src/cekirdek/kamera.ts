import { FreeCamera, Vector3, type Scene } from "@babylonjs/core";
import { SU_SEVIYESI, type Arazi } from "../dunya/arazi";
import { kistir, yumusatma } from "./matematik";

/** Oyun başladığında kameranın eğitmene uzaklığı (metre). */
export const OYUN_MESAFESI = 6.5;
const EN_YAKIN = 2.6;
const EN_UZAK = 12;
/** Kameranın baktığı nokta, hedefin ayaklarından bu kadar yukarıdadır. */
const ODAK_YUKSEKLIGI = 1.45;
/** Olağan görüş açısı (radyan). */
const GORUS_ACISI = 0.95;
/** Bir ana vurgu yapılırken görüş açısı bu kadar daralır; kamera o ana yaklaşmış gibi olur. */
const VURGU_DARALMASI = 0.2;

/**
 * Hedefi arkasından izleyen üçüncü şahıs kamerası. Fareyle çevrilir,
 * tekerlekle yaklaşır; araziye gömülmemek için gerektiğinde öne gelir.
 */
export class TakipKamerasi {
  readonly kamera: FreeCamera;
  /** Yatay açı (radyan); 0 iken kamera +Z yönüne bakar. */
  sapma = 0;
  /** Dikey açı (radyan); büyüdükçe kamera yukarıdan bakar. */
  egim = 0.32;

  /**
   * Bakış noktasının sağa kayması istenen miktar (metre). Tabletle tararken
   * eğitmen ekranın ortasından çekilir ki imlecin önü açık kalsın.
   */
  yanKayma = 0;
  private suankiYanKayma = 0;

  private mesafe = OYUN_MESAFESI;
  private istenenMesafe = OYUN_MESAFESI;
  private readonly odak = new Vector3();
  private odakHazir = false;
  /** Süren sarsıntının şiddeti (metre); kendiliğinden söner. */
  private sarsinti = 0;
  private sarsintiZamani = 0;
  /** Vurgulanan an: kamera bir süre o noktaya doğru kayar ve yaklaşır. */
  private readonly vurgu = { x: 0, y: 0, z: 0, kalan: 0, agirlik: 0, kayma: 0.55, daralma: VURGU_DARALMASI };

  constructor(sahne: Scene) {
    this.kamera = new FreeCamera("kamera", new Vector3(0, 6, -10), sahne);
    this.kamera.minZ = 0.15;
    this.kamera.maxZ = 900;
    this.kamera.fov = GORUS_ACISI;
    sahne.activeCamera = this.kamera;
  }

  /** Fare hareketiyle kamerayı çevirir (piksel cinsinden). */
  dondur(fareX: number, fareY: number): void {
    this.sapma += fareX * 0.0026;
    this.egim = kistir(this.egim + fareY * 0.0022, -0.2, 1.25);
  }

  /** Tekerlek adımıyla yaklaşır ya da uzaklaşır. */
  yaklastir(tekerAdimi: number): void {
    this.istenenMesafe = kistir(this.istenenMesafe + tekerAdimi * 0.8, EN_YAKIN, EN_UZAK);
  }

  /** Kameranın hedefe olması istenen uzaklığı (metre). */
  get mesafeHedefi(): number {
    return this.istenenMesafe;
  }

  /** Kameranın hedefe uzaklığını doğrudan belirler (metre). */
  mesafeAyarla(mesafe: number): void {
    this.istenenMesafe = kistir(mesafe, EN_YAKIN, EN_UZAK);
  }

  /**
   * Kamerayı sarsar: darbelerin ağırlığını hissettirir.
   * @param siddet Sarsıntının en büyük kayması (metre); süren daha güçlü bir sarsıntı korunur.
   */
  sars(siddet: number): void {
    this.sarsinti = Math.max(this.sarsinti, siddet);
  }

  /**
   * Bir anı vurgular: kamera verilen süre boyunca o noktaya doğru kayar ve
   * görüş açısını daraltarak yaklaşır, sonra yumuşakça eski yerine döner.
   * @param kayma Bakış noktasının o ana ne kadar kayacağı: 0 hiç, 1 tam üstüne.
   * @param daralma Görüş açısının ne kadar daralacağı (radyan).
   */
  vurgula(x: number, y: number, z: number, sure: number, kayma = 0.55, daralma = VURGU_DARALMASI): void {
    const vurgu = this.vurgu;
    vurgu.x = x;
    vurgu.y = y;
    vurgu.z = z;
    vurgu.kalan = sure;
    vurgu.kayma = kayma;
    vurgu.daralma = daralma;
  }

  /** Belirleyici bir an vurgulanıyor mu (dövüşün hafif çerçevelemesi sayılmaz). */
  get vurguSuruyor(): boolean {
    return this.vurgu.kalan > 0.3;
  }

  /** Kameranın yatay düzlemde baktığı yön; hareket tuşları buna göre yorumlanır. */
  ileri(): { x: number; z: number } {
    return { x: Math.sin(this.sapma), z: Math.cos(this.sapma) };
  }

  /** Kamerayı hedefin (ayak noktası) arkasına yerleştirir. */
  guncelle(dt: number, hedefX: number, hedefY: number, hedefZ: number, arazi: Arazi): void {
    const takip = this.odakHazir ? yumusatma(14, dt) : 1;
    this.odakHazir = true;

    // Vurgulanan an sürerken bakış noktası hedefle o an arasına kayar.
    const vurgu = this.vurgu;
    vurgu.kalan = Math.max(0, vurgu.kalan - dt);
    vurgu.agirlik += ((vurgu.kalan > 0 ? 1 : 0) - vurgu.agirlik) * yumusatma(vurgu.kalan > 0 ? 9 : 3.5, dt);
    const kayma = vurgu.agirlik * vurgu.kayma;
    this.suankiYanKayma += (this.yanKayma - this.suankiYanKayma) * yumusatma(9, dt);
    const yan = this.suankiYanKayma;
    const bakisX = hedefX + (vurgu.x - hedefX) * kayma + Math.cos(this.sapma) * yan;
    const bakisY = hedefY + ODAK_YUKSEKLIGI + (vurgu.y - hedefY - ODAK_YUKSEKLIGI) * kayma + yan * 0.25;
    const bakisZ = hedefZ + (vurgu.z - hedefZ) * kayma - Math.sin(this.sapma) * yan;
    this.kamera.fov += (GORUS_ACISI - vurgu.daralma * vurgu.agirlik - this.kamera.fov) * yumusatma(10, dt);

    this.odak.x += (bakisX - this.odak.x) * takip;
    this.odak.y += (bakisY - this.odak.y) * takip;
    this.odak.z += (bakisZ - this.odak.z) * takip;

    // Odaktan kameraya doğru birim yön.
    const yatay = Math.cos(this.egim);
    const yonX = -Math.sin(this.sapma) * yatay;
    const yonY = Math.sin(this.egim);
    const yonZ = -Math.cos(this.sapma) * yatay;

    // Odaktan dışarı doğru yürüyerek araziye girilen ilk noktayı bul.
    let izinli = this.istenenMesafe;
    const adimSayisi = 16;
    for (let i = 1; i <= adimSayisi; i++) {
      const d = (this.istenenMesafe * i) / adimSayisi;
      const zemin = this.zemin(arazi, this.odak.x + yonX * d, this.odak.z + yonZ * d) + 0.4;
      if (this.odak.y + yonY * d < zemin) {
        izinli = Math.max(1.2, (this.istenenMesafe * (i - 1)) / adimSayisi);
        break;
      }
    }
    // Engel çıkınca hızla öne gel, engel kalkınca yavaşça geri açıl.
    this.mesafe += (izinli - this.mesafe) * yumusatma(izinli < this.mesafe ? 30 : 5, dt);

    const konum = this.kamera.position;
    konum.x = this.odak.x + yonX * this.mesafe;
    konum.y = this.odak.y + yonY * this.mesafe;
    konum.z = this.odak.z + yonZ * this.mesafe;
    if (this.sarsinti > 0.002) {
      // Birbirine uymayan üç dalga, düzensiz bir titreme verir.
      this.sarsintiZamani += dt;
      const t = this.sarsintiZamani;
      konum.x += Math.sin(t * 83) * this.sarsinti;
      konum.y += Math.sin(t * 97 + 1.3) * this.sarsinti * 0.8;
      konum.z += Math.sin(t * 71 + 2.1) * this.sarsinti;
      this.sarsinti *= Math.exp(-dt * 9);
    } else {
      this.sarsinti = 0;
    }
    konum.y = Math.max(konum.y, this.zemin(arazi, konum.x, konum.z) + 0.3);
    this.kamera.setTarget(this.odak);
  }

  private zemin(arazi: Arazi, x: number, z: number): number {
    return Math.max(arazi.yukseklik(x, z), SU_SEVIYESI);
  }
}
