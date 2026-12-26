import {
  Color3,
  MeshBuilder,
  StandardMaterial,
  type CascadedShadowGenerator,
  type Mesh,
  type Scene,
} from "@babylonjs/core";
import { ADALAR, adaYerlesimUret, lavGolu, type AdaTanimi } from "./adalar";
import { Arazi } from "./arazi";
import { araziAgiOlustur } from "./araziAgi";
import { bitkiOrnekleri } from "./bitkiOrtusu";
import { otlarIcinde } from "./bitkiRuzgari";
import { EngelIzgarasi } from "./carpisma";
import { disYerlesimUret } from "./disYaban";
import { dekorEngelleri, dekorOrnekleri } from "./dekorDuzeni";
import { deniz } from "./deniz";
import { ruzgar, ruzgarHesapla } from "./hava";
import { Gokyuzu } from "./gokyuzu";
import type { ModelKutuphanesi } from "./modelKutuphanesi";
import { modelleriDiz } from "./modelSahnesi";
import { SuYuzeyi } from "./suYuzeyi";
import { UstaOcagi } from "./ustaOcagi";
import { yapiEngelleri, yapiOrnekleri } from "./yapiDuzeni";
import { ENGEL_YARICAPI, yerlesimUret, type Yerlesim } from "./yerlesim";

/** Uzak adanın örtüsü, kamera kıyısına bu kadar yaklaşınca çizilir; ötesini sis örter (metre). */
const ADA_GORUSU = 330;

/** Köz Adası'nın kraterinde ağır ağır kabaran lav. */
function lavOlustur(sahne: Scene, arazi: Arazi): Mesh {
  const { x, y, z, r } = lavGolu(arazi);
  const lav = MeshBuilder.CreateDisc("lav", { radius: r, tessellation: 24 }, sahne);
  lav.rotation.x = Math.PI / 2;
  lav.position.set(x, y, z);
  const malzeme = new StandardMaterial("lavMalzemesi", sahne);
  malzeme.disableLighting = true;
  malzeme.emissiveColor = new Color3(1, 0.42, 0.1);
  malzeme.backFaceCulling = false;
  lav.material = malzeme;
  lav.isPickable = false;
  return lav;
}

/** Oyunun dünyası: ada, deniz, su, gökyüzü, ışıklar, bitki örtüsü, süsler ve engeller. */
export class Dunya {
  readonly arazi = new Arazi();
  readonly engeller = new EngelIzgarasi();
  readonly golgeler: CascadedShadowGenerator;
  readonly yerlesimler: Yerlesim[];
  readonly ustaOcagi: UstaOcagi;
  readonly gokyuzu: Gokyuzu;
  private readonly su: SuYuzeyi;
  /** Su yüzeyinde duran, suyla birlikte dalgalanan modeller: nilüferler, kano. */
  private readonly yuzenler: Mesh[];
  private readonly lav: Mesh;
  /** Uzak adaların ağaç ve kayaları; uzaktan çizilmezler. */
  private readonly adaAglari: Array<{ ada: AdaTanimi; aglar: Mesh[]; gorunur: boolean }>;

  /**
   * Sahnenin etkin kamerası bu kurucudan önce oluşturulmuş olmalıdır.
   * @param modeller Önceden indirilmiş çevre modelleri.
   */
  constructor(sahne: Scene, modeller: ModelKutuphanesi) {
    this.gokyuzu = new Gokyuzu(sahne);
    this.golgeler = this.gokyuzu.golgeler;
    araziAgiOlustur(sahne, this.arazi);
    this.su = new SuYuzeyi(sahne, this.arazi);
    this.ustaOcagi = new UstaOcagi(sahne, this.arazi, this.engeller, this.golgeler);

    this.yerlesimler = [...yerlesimUret(this.arazi), ...disYerlesimUret(this.arazi)];
    const dekor = dekorOrnekleri(this.arazi);
    const sudakiler = this.yerlesimler.filter((yer) => yer.tur === "nilufer");
    const karadakiler = this.yerlesimler.filter((yer) => yer.tur !== "nilufer");
    modelleriDiz(
      sahne,
      modeller,
      [...bitkiOrnekleri(karadakiler), ...dekor.karada, ...yapiOrnekleri(this.arazi)],
      this.golgeler,
    );
    this.yuzenler = modelleriDiz(sahne, modeller, [...bitkiOrnekleri(sudakiler), ...dekor.suda], this.golgeler);

    this.lav = lavOlustur(sahne, this.arazi);
    const adaYerleri = ADALAR.map((ada) => adaYerlesimUret(this.arazi, ada));
    this.adaAglari = ADALAR.map((ada, i) => ({
      ada,
      aglar: modelleriDiz(sahne, modeller, bitkiOrnekleri(adaYerleri[i]!), this.golgeler),
      gorunur: true,
    }));
    this.yerlesimler.push(...adaYerleri.flat());

    for (const yer of this.yerlesimler) {
      const r = ENGEL_YARICAPI[yer.tur] * yer.olcek;
      if (r > 0) this.engeller.ekle({ x: yer.x, z: yer.z, r });
    }
    const dekorunEngelleri = dekorEngelleri();
    for (const daire of dekorunEngelleri.daireler) this.engeller.ekle(daire);
    for (const kutu of dekorunEngelleri.kutular) this.engeller.kutuEkle(kutu);
    const yapilarinEngelleri = yapiEngelleri();
    for (const daire of yapilarinEngelleri.daireler) this.engeller.ekle(daire);
    for (const kutu of yapilarinEngelleri.kutular) this.engeller.kutuEkle(kutu);
  }

  /**
   * Her karede çağrılır.
   * @param zaman Oyunun başından beri geçen saniye.
   * @param oyuncu Eğitmenin konumu.
   * @param kamera Kameranın konumu.
   */
  guncelle(dt: number, zaman: number, oyuncu: { x: number; z: number }, kamera: { x: number; y: number; z: number }): void {
    deniz.zaman = zaman;
    Object.assign(ruzgar, ruzgarHesapla(zaman));
    otlarIcinde.x = oyuncu.x;
    otlarIcinde.z = oyuncu.z;
    this.gokyuzu.guncelle(dt, zaman);
    this.su.guncelle(zaman, kamera, this.gokyuzu.durum);
    const dalga = Math.sin(zaman * 0.8) * 0.03;
    for (const ag of this.yuzenler) ag.position.y = dalga;
    this.lav.scaling.setAll(1 + Math.sin(zaman * 0.6) * 0.03);
    for (const grup of this.adaAglari) {
      const gorunur = Math.hypot(kamera.x - grup.ada.x, kamera.z - grup.ada.z) < grup.ada.r + ADA_GORUSU;
      if (gorunur === grup.gorunur) continue;
      grup.gorunur = gorunur;
      for (const ag of grup.aglar) ag.setEnabled(gorunur);
    }
    this.ustaOcagi.guncelle(dt, zaman, oyuncu.x, oyuncu.z, kamera.x, kamera.z);
  }
}
