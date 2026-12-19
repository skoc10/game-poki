import { FreeCamera, Vector3, type Scene } from "@babylonjs/core";
import { SU_SEVIYESI, type Arazi } from "../dunya/arazi";
import { kistir, yumusatma } from "./matematik";

/** Oyun başladığında kameranın eğitmene uzaklığı (metre). */
export const OYUN_MESAFESI = 6.5;
const EN_YAKIN = 2.6;
const EN_UZAK = 12;
/** Kameranın baktığı nokta, hedefin ayaklarından bu kadar yukarıdadır. */
const ODAK_YUKSEKLIGI = 1.45;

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

  private mesafe = OYUN_MESAFESI;
  private istenenMesafe = OYUN_MESAFESI;
  private readonly odak = new Vector3();
  private odakHazir = false;

  constructor(sahne: Scene) {
    this.kamera = new FreeCamera("kamera", new Vector3(0, 6, -10), sahne);
    this.kamera.minZ = 0.15;
    this.kamera.maxZ = 900;
    this.kamera.fov = 0.95;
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

  /** Kameranın yatay düzlemde baktığı yön; hareket tuşları buna göre yorumlanır. */
  ileri(): { x: number; z: number } {
    return { x: Math.sin(this.sapma), z: Math.cos(this.sapma) };
  }

  /** Kamerayı hedefin (ayak noktası) arkasına yerleştirir. */
  guncelle(dt: number, hedefX: number, hedefY: number, hedefZ: number, arazi: Arazi): void {
    const takip = this.odakHazir ? yumusatma(14, dt) : 1;
    this.odakHazir = true;
    this.odak.x += (hedefX - this.odak.x) * takip;
    this.odak.y += (hedefY + ODAK_YUKSEKLIGI - this.odak.y) * takip;
    this.odak.z += (hedefZ - this.odak.z) * takip;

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
    konum.y = Math.max(konum.y, this.zemin(arazi, konum.x, konum.z) + 0.3);
    this.kamera.setTarget(this.odak);
  }

  private zemin(arazi: Arazi, x: number, z: number): number {
    return Math.max(arazi.yukseklik(x, z), SU_SEVIYESI);
  }
}
