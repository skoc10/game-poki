import {
  Color3,
  MeshBuilder,
  StandardMaterial,
  type CascadedShadowGenerator,
  type Mesh,
  type Scene,
} from "@babylonjs/core";
import { ARAZI_BOYUTU, Arazi, SU_SEVIYESI } from "./arazi";
import { araziAgiOlustur } from "./araziAgi";
import { bitkiOrtusuOlustur } from "./bitkiOrtusu";
import { EngelIzgarasi } from "./carpisma";
import { gokyuzuOlustur, isiklariKur } from "./gokyuzu";
import { UstaOcagi } from "./ustaOcagi";
import { ENGEL_YARICAPI, yerlesimUret, type Yerlesim } from "./yerlesim";

function suOlustur(sahne: Scene): Mesh {
  const su = MeshBuilder.CreateGround("su", { width: ARAZI_BOYUTU, height: ARAZI_BOYUTU }, sahne);
  su.position.y = SU_SEVIYESI;
  const malzeme = new StandardMaterial("suMalzemesi", sahne);
  malzeme.diffuseColor = new Color3(0.2, 0.52, 0.72);
  malzeme.specularColor = new Color3(0.35, 0.35, 0.35);
  malzeme.specularPower = 48;
  malzeme.alpha = 0.76;
  su.material = malzeme;
  su.isPickable = false;
  return su;
}

/** Deneme alanı: arazi, su, gökyüzü, ışıklar, bitki örtüsü ve engeller. */
export class Dunya {
  readonly arazi = new Arazi();
  readonly engeller = new EngelIzgarasi();
  readonly golgeler: CascadedShadowGenerator;
  readonly yerlesimler: Yerlesim[];
  readonly ustaOcagi: UstaOcagi;
  private readonly su: Mesh;

  /** Sahnenin etkin kamerası bu kurucudan önce oluşturulmuş olmalıdır. */
  constructor(sahne: Scene) {
    gokyuzuOlustur(sahne);
    this.golgeler = isiklariKur(sahne);
    araziAgiOlustur(sahne, this.arazi);
    this.su = suOlustur(sahne);
    this.ustaOcagi = new UstaOcagi(sahne, this.arazi, this.engeller, this.golgeler);

    this.yerlesimler = yerlesimUret(this.arazi);
    bitkiOrtusuOlustur(sahne, this.yerlesimler, this.golgeler);
    for (const yer of this.yerlesimler) {
      const r = ENGEL_YARICAPI[yer.tur] * yer.olcek;
      if (r > 0) this.engeller.ekle({ x: yer.x, z: yer.z, r });
    }
  }

  /**
   * Her karede çağrılır.
   * @param zaman Oyunun başından beri geçen saniye.
   * @param oyuncu Eğitmenin konumu.
   * @param kamera Kameranın konumu.
   */
  guncelle(dt: number, zaman: number, oyuncu: { x: number; z: number }, kamera: { x: number; z: number }): void {
    this.su.position.y = SU_SEVIYESI + Math.sin(zaman * 0.8) * 0.03;
    this.ustaOcagi.guncelle(dt, zaman, oyuncu.x, oyuncu.z, kamera.x, kamera.z);
  }
}
