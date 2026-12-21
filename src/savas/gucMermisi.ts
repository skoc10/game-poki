import { MeshBuilder, TransformNode, type Mesh, type ParticleSystem, type Scene } from "@babylonjs/core";
import { isiyanRenk } from "../cekirdek/malzeme";
import { SU_SEVIYESI } from "../dunya/arazi";
import type { Dunya } from "../dunya/dunya";
import type { Yaren } from "../varliklar/yaren";
import type { GucEfekti } from "../veri/yarenler";
import { izBirak, patlama } from "./efektler";

/** Merminin hızı (metre/saniye). */
const HIZ = 13;
/** Hedefe varamayan mermi bu kadar sonra söner (saniye). */
const AZAMI_OMUR = 3;
/** Çarkın yarıçapı (metre). */
const CARK_YARICAPI = 0.42;

function malzemeAdi(renk: readonly [number, number, number]): string {
  return `guc-${renk.map((deger) => Math.round(deger * 255)).join("-")}`;
}

/** Gücün görünen cismini kurar. Cisim +Z yönüne bakar; `donen` her karede kendi çevresinde döner. */
function cisimOlustur(sahne: Scene, efekt: GucEfekti): { kok: TransformNode; donen: TransformNode; aglar: Mesh[] } {
  const kok = new TransformNode("gucMermisi", sahne);
  const donen = new TransformNode("gucMermisiDonen", sahne);
  donen.parent = kok;
  const ana = isiyanRenk(sahne, malzemeAdi(efekt.renk), efekt.renk[0], efekt.renk[1], efekt.renk[2]);
  const acik = isiyanRenk(sahne, malzemeAdi(efekt.iz), efekt.iz[0], efekt.iz[1], efekt.iz[2]);
  const aglar: Mesh[] = [];
  const ekle = (ag: Mesh, malzeme = ana): Mesh => {
    ag.parent = donen;
    ag.material = malzeme;
    ag.isPickable = false;
    aglar.push(ag);
    return ag;
  };

  if (efekt.bicim === "cark") {
    // Dik duran, ileri doğru yuvarlanan çark: halka, göbek ve kanatlar.
    const halka = ekle(
      MeshBuilder.CreateTorus("cark", { diameter: CARK_YARICAPI * 2, thickness: 0.13, tessellation: 14 }, sahne),
    );
    halka.rotation.z = Math.PI / 2;
    const gobek = ekle(MeshBuilder.CreateCylinder("carkGobek", { height: 0.2, diameter: 0.24, tessellation: 8 }, sahne), acik);
    gobek.rotation.z = Math.PI / 2;
    for (let i = 0; i < 6; i++) {
      const aci = (i / 6) * Math.PI * 2;
      const kanat = ekle(MeshBuilder.CreateBox("carkKanat", { width: 0.2, height: 0.07, depth: CARK_YARICAPI * 0.95 }, sahne), acik);
      kanat.position.set(0, Math.cos(aci) * CARK_YARICAPI * 0.5, Math.sin(aci) * CARK_YARICAPI * 0.5);
      kanat.rotation.x = -aci + Math.PI / 2;
    }
  } else if (efekt.bicim === "top") {
    ekle(MeshBuilder.CreateIcoSphere("top", { radius: 0.27, subdivisions: 1, flat: true }, sahne));
    ekle(MeshBuilder.CreateIcoSphere("topIc", { radius: 0.17, subdivisions: 1, flat: true }, sahne), acik).position.z = -0.16;
  } else if (efekt.bicim === "diken") {
    // Ucu ileri bakan üç diken.
    for (const [x, y, boy] of [
      [0, 0.06, 0.62],
      [-0.16, -0.06, 0.48],
      [0.16, -0.06, 0.48],
    ] as const) {
      const diken = ekle(
        MeshBuilder.CreateCylinder("diken", { height: boy, diameterTop: 0, diameterBottom: 0.13, tessellation: 5 }, sahne),
        x === 0 ? ana : acik,
      );
      diken.rotation.x = Math.PI / 2;
      diken.position.set(x, y, 0);
    }
  } else {
    // Hilal: gidiş yönüne dik duran yassı bir bıçak, arkasında daha soluk bir ikincisi.
    ekle(MeshBuilder.CreateIcoSphere("hilal", { radius: 0.5, subdivisions: 1, flat: true }, sahne)).scaling.set(1.5, 0.12, 0.42);
    const arka = ekle(MeshBuilder.CreateIcoSphere("hilalArka", { radius: 0.5, subdivisions: 1, flat: true }, sahne), acik);
    arka.scaling.set(1.1, 0.08, 0.3);
    arka.position.z = -0.3;
  }
  return { kok, donen, aglar };
}

/** Hedefine doğru giden imza gücü. Hedefe varınca `vardi` true olur. */
export class GucMermisi {
  vardi = false;
  /** Hedefe varamadan söndü mü. */
  sondu = false;

  private readonly kok: TransformNode;
  private readonly donen: TransformNode;
  private readonly iz: ParticleSystem;
  private omur = 0;

  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    readonly atan: Yaren,
    readonly hedef: Yaren,
    private readonly efekt: GucEfekti,
    /** Cismin büyüklüğü; verilmezse atanın evrim kademesine göre belirlenir. */
    boyut?: number,
  ) {
    const cisim = cisimOlustur(sahne, efekt);
    this.kok = cisim.kok;
    this.donen = cisim.donen;
    const cikis = atan.govdeOrtasi;
    const ileri = atan.yaricap + 0.3;
    this.kok.position.set(cikis.x + Math.sin(atan.yon) * ileri, cikis.y, cikis.z + Math.cos(atan.yon) * ileri);
    this.kok.rotation.y = atan.yon;
    // Evrilmiş yarenin gücü daha iri görünür.
    this.kok.scaling.setAll(boyut ?? 0.4 + atan.gucCarpani * 0.6);
    this.iz = izBirak(sahne, cisim.aglar[0]!, efekt.iz);
  }

  guncelle(dt: number): void {
    if (this.vardi || this.sondu) return;
    this.omur += dt;
    const konum = this.kok.position;
    const nisan = this.hedef.govdeOrtasi;
    const yerde = this.efekt.bicim === "cark";
    const hedefY = yerde ? this.zemin(nisan.x, nisan.z) + CARK_YARICAPI : nisan.y;
    const dx = nisan.x - konum.x;
    const dz = nisan.z - konum.z;
    const yatay = Math.hypot(dx, dz);

    if (yatay <= this.hedef.yaricap + 0.25 || this.omur > AZAMI_OMUR) {
      this.vardi = this.omur <= AZAMI_OMUR;
      this.sondu = !this.vardi;
      patlama(this.sahne, konum.x, konum.y, konum.z, this.efekt.iz, 30, 1.1);
      patlama(this.sahne, konum.x, konum.y, konum.z, this.efekt.renk, 16, 0.8);
      this.kaldir();
      return;
    }

    const adim = Math.min(yatay, HIZ * dt);
    konum.x += (dx / yatay) * adim;
    konum.z += (dz / yatay) * adim;
    // Çark yerde yuvarlanır; öbürleri hedefin gövdesine doğru süzülür.
    konum.y = yerde ? this.zemin(konum.x, konum.z) + CARK_YARICAPI : konum.y + (hedefY - konum.y) * Math.min(1, (adim / yatay) * 1.5);
    this.kok.rotation.y = Math.atan2(dx, dz);

    if (this.efekt.bicim === "cark") this.donen.rotation.x += dt * (HIZ / CARK_YARICAPI);
    else if (this.efekt.bicim === "top") this.donen.rotation.x += dt * 9;
    else if (this.efekt.bicim === "hilal") this.donen.rotation.y += dt * 16;
    else this.donen.rotation.z += dt * 12;
  }

  /** Mermiyi ve izini sahneden kaldırır. */
  kaldir(): void {
    this.iz.stop();
    this.kok.dispose(false, false);
  }

  private zemin(x: number, z: number): number {
    return Math.max(this.dunya.arazi.yukseklik(x, z), SU_SEVIYESI);
  }
}
