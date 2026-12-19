import { MeshBuilder, TransformNode, type Mesh, type Scene } from "@babylonjs/core";
import { duzRenk } from "../cekirdek/malzeme";
import { aciFarki, yumusatma } from "../cekirdek/matematik";
import type { Dunya } from "../dunya/dunya";
import type { Kilik, KisiTanimi } from "../veri/yerler";

/** Kişi, oyuncu bu kadar yakındayken ona döner (metre). */
const ILGI_MESAFESI = 8;
/** Bu kadar uzaktaki kişi çizilmez (metre). */
const GORUS_MESAFESI = 75;
/** Kişinin çarpışma yarıçapı (metre). */
const YARICAP = 0.36;

type Renk = readonly [number, number, number];

interface KilikTanimi {
  giysi: Renk;
  kusak: Renk;
  pantolon: Renk;
  sac: Renk;
  /** Başındaki: hasır şapka, yazma, kukuleta ya da hiçbiri. */
  baslik: "sapka" | "yazma" | "kukuleta" | "yok";
  baslikRengi: Renk;
  /** Elinde değnek var mı. */
  degnek: boolean;
}

const KILIKLAR: Record<Kilik, KilikTanimi> = {
  koylu: {
    giysi: [0.74, 0.52, 0.28],
    kusak: [0.36, 0.22, 0.14],
    pantolon: [0.3, 0.26, 0.24],
    sac: [0.2, 0.14, 0.1],
    baslik: "sapka",
    baslikRengi: [0.9, 0.78, 0.46],
    degnek: false,
  },
  nine: {
    giysi: [0.52, 0.3, 0.5],
    kusak: [0.9, 0.74, 0.3],
    pantolon: [0.34, 0.2, 0.34],
    sac: [0.82, 0.82, 0.84],
    baslik: "yazma",
    baslikRengi: [0.93, 0.9, 0.82],
    degnek: true,
  },
  korucu: {
    giysi: [0.28, 0.44, 0.27],
    kusak: [0.42, 0.28, 0.16],
    pantolon: [0.33, 0.27, 0.2],
    sac: [0.36, 0.22, 0.12],
    baslik: "kukuleta",
    baslikRengi: [0.22, 0.34, 0.22],
    degnek: true,
  },
  bekci: {
    giysi: [0.74, 0.2, 0.18],
    kusak: [0.95, 0.76, 0.24],
    pantolon: [0.2, 0.2, 0.26],
    sac: [0.14, 0.12, 0.12],
    baslik: "yok",
    baslikRengi: [0.95, 0.76, 0.24],
    degnek: true,
  },
};

/**
 * Obalarda ve arenalarda duran, oyuncuyla konuşan kişi. Yerinden kıpırdamaz;
 * oyuncu yaklaşınca ona döner. Modeli kodla kurulur, yüzü +Z yönüne bakar.
 */
export class Kisi {
  readonly ad: string;
  readonly x: number;
  readonly z: number;
  private yon: number;
  private readonly durusYonu: number;
  private readonly kok: TransformNode;
  private readonly govde: TransformNode;
  private readonly kol: TransformNode;

  constructor(sahne: Scene, dunya: Dunya, tanim: KisiTanimi) {
    this.ad = tanim.ad;
    this.x = tanim.x;
    this.z = tanim.z;
    this.yon = tanim.yon;
    this.durusYonu = tanim.yon;

    const kilik = KILIKLAR[tanim.kilik];
    const malzeme = (ad: string, renk: Renk) => duzRenk(sahne, `kisi-${tanim.kilik}-${ad}`, renk[0], renk[1], renk[2]);
    const renkler = {
      giysi: malzeme("giysi", kilik.giysi),
      kusak: malzeme("kusak", kilik.kusak),
      pantolon: malzeme("pantolon", kilik.pantolon),
      sac: malzeme("sac", kilik.sac),
      baslik: malzeme("baslik", kilik.baslikRengi),
      ten: duzRenk(sahne, "kisi-ten", 0.92, 0.74, 0.6),
      goz: duzRenk(sahne, "kisi-goz", 0.12, 0.1, 0.1),
      agac: duzRenk(sahne, "kisi-agac", 0.45, 0.3, 0.17),
    };

    this.kok = new TransformNode(`kisi-${tanim.ad}`, sahne);
    this.kok.position.set(tanim.x, dunya.arazi.yukseklik(tanim.x, tanim.z), tanim.z);
    this.kok.rotation.y = tanim.yon;
    this.govde = new TransformNode("kisiGovde", sahne);
    this.govde.parent = this.kok;

    const ekle = (ag: Mesh, ebeveyn: TransformNode, renk: keyof typeof renkler, x: number, y: number, z: number): Mesh => {
      ag.parent = ebeveyn;
      ag.position.set(x, y, z);
      ag.material = renkler[renk];
      ag.isPickable = false;
      ag.receiveShadows = true;
      dunya.golgeler.addShadowCaster(ag);
      return ag;
    };
    const kutu = (ad: string, en: number, boy: number, derinlik: number): Mesh =>
      MeshBuilder.CreateBox(ad, { width: en, height: boy, depth: derinlik }, sahne);
    const koni = (ad: string, boy: number, ust: number, alt: number, kenar: number): Mesh => {
      const ag = MeshBuilder.CreateCylinder(ad, { height: boy, diameterTop: ust, diameterBottom: alt, tessellation: kenar }, sahne);
      ag.convertToFlatShadedMesh();
      return ag;
    };

    // Bacaklar ve çizmeler.
    for (const x of [-0.11, 0.11]) {
      ekle(kutu("kisiBacak", 0.15, 0.5, 0.17), this.govde, "pantolon", x, 0.33, 0);
      ekle(kutu("kisiAyak", 0.17, 0.12, 0.27), this.govde, "agac", x, 0.06, 0.04);
    }
    // Dizlere inen, aşağı doğru genişleyen giysi ve kuşak.
    ekle(koni("kisiGiysi", 0.78, 0.3, 0.66, 6), this.govde, "giysi", 0, 0.9, 0);
    ekle(koni("kisiKusak", 0.1, 0.46, 0.5, 6), this.govde, "kusak", 0, 0.92, 0);

    // Sol kol yanda durur; sağ kol omuzdan döner, değneği o tutar.
    ekle(kutu("kisiSolKol", 0.1, 0.44, 0.1), this.govde, "giysi", -0.25, 1.0, 0);
    ekle(kutu("kisiSolEl", 0.09, 0.09, 0.09), this.govde, "ten", -0.25, 0.74, 0);
    this.kol = new TransformNode("kisiKol", sahne);
    this.kol.parent = this.govde;
    this.kol.position.set(0.25, 1.22, 0);
    ekle(kutu("kisiSagKol", 0.1, 0.44, 0.1), this.kol, "giysi", 0, -0.22, 0);
    ekle(kutu("kisiSagEl", 0.09, 0.09, 0.09), this.kol, "ten", 0, -0.48, 0);
    if (kilik.degnek) {
      this.kol.rotation.x = -0.5;
      const degnek = ekle(koni("kisiDegnek", 1.5, 0.045, 0.06, 5), this.kol, "agac", 0, -0.42, 0.1);
      degnek.rotation.x = 0.5;
    }

    // Baş, saç, gözler.
    const bas = MeshBuilder.CreateIcoSphere("kisiBas", { radius: 0.18, subdivisions: 2, flat: true }, sahne);
    ekle(bas, this.govde, "ten", 0, 1.5, 0);
    const sac = MeshBuilder.CreateIcoSphere("kisiSac", { radius: 0.19, subdivisions: 2, flat: true }, sahne);
    sac.scaling.set(1.04, 0.8, 1.06);
    ekle(sac, this.govde, "sac", 0, 1.56, -0.035);
    for (const x of [-0.065, 0.065]) ekle(kutu("kisiGoz", 0.034, 0.05, 0.02), this.govde, "goz", x, 1.5, 0.168);

    if (kilik.baslik === "sapka") {
      ekle(koni("kisiSapkaKenari", 0.04, 0.62, 0.62, 8), this.govde, "baslik", 0, 1.65, 0);
      ekle(koni("kisiSapkaTepesi", 0.16, 0.2, 0.34, 8), this.govde, "baslik", 0, 1.74, 0);
    } else if (kilik.baslik === "yazma") {
      const yazma = MeshBuilder.CreateIcoSphere("kisiYazma", { radius: 0.21, subdivisions: 2, flat: true }, sahne);
      yazma.scaling.set(1.06, 0.9, 1.1);
      ekle(yazma, this.govde, "baslik", 0, 1.57, -0.04);
      ekle(kutu("kisiYazmaUcu", 0.2, 0.22, 0.06), this.govde, "baslik", 0, 1.36, -0.16);
    } else if (kilik.baslik === "kukuleta") {
      ekle(koni("kisiKukuleta", 0.3, 0.02, 0.46, 6), this.govde, "baslik", 0, 1.72, -0.03);
    } else {
      // Başlıksız kişinin alnında kuşağıyla aynı renkte bir bağ olur.
      ekle(koni("kisiAlinBagi", 0.05, 0.39, 0.39, 8), this.govde, "baslik", 0, 1.58, 0);
    }

    dunya.engeller.ekle({ x: this.x, z: this.z, r: YARICAP });
  }

  /** Oyuncu yakınsa ona döner, uzaklaşınca eski duruşuna geri döner. */
  guncelle(dt: number, zaman: number, oyuncu: { x: number; z: number }): void {
    const dx = oyuncu.x - this.x;
    const dz = oyuncu.z - this.z;
    const uzaklik = Math.hypot(dx, dz);
    const gorunur = uzaklik < GORUS_MESAFESI;
    if (this.kok.isEnabled() !== gorunur) this.kok.setEnabled(gorunur);
    if (!gorunur) return;

    const hedef = uzaklik < ILGI_MESAFESI ? Math.atan2(dx, dz) : this.durusYonu;
    this.yon += aciFarki(hedef, this.yon) * yumusatma(4, dt);
    this.kok.rotation.y = this.yon;
    // Ağır ağır nefes alır, hafifçe sallanır.
    this.govde.position.y = Math.sin(zaman * 1.7 + this.x) * 0.012;
    this.govde.rotation.z = Math.sin(zaman * 0.8 + this.z) * 0.02;
  }
}
