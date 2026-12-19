import { MeshBuilder, TransformNode, type Mesh, type Scene, type Vector3 } from "@babylonjs/core";
import { aciFarki, yumusatma } from "../cekirdek/matematik";
import { SU_SEVIYESI } from "../dunya/arazi";
import type { Dunya } from "../dunya/dunya";
import { hareketCozumle } from "../dunya/hareket";
import { EGITMEN_BASLANGIC } from "../dunya/ustaOcagiDuzeni";
import { duzRenk } from "../cekirdek/malzeme";

/** Yürüme hızı (metre/saniye). */
export const YURUME_HIZI = 2.8;
/** Koşma hızı (metre/saniye). */
export const KOSU_HIZI = 6;
/** Eğitmenin çarpışma yarıçapı (metre). */
const YARICAP = 0.32;
/** Suda en fazla bu kadar batar; ötesine zaten giremez. */
const AZAMI_BATMA = 0.45;

interface EgitmenModeli {
  kok: TransformNode;
  govde: TransformNode;
  solBacak: TransformNode;
  sagBacak: TransformNode;
  solKol: TransformNode;
  sagKol: TransformNode;
  atkiUcu: TransformNode;
  aglar: Mesh[];
}

/** Eğitmenin kodla kurulan, köşeli üsluptaki modeli. Yüzü +Z yönüne bakar. */
function modelOlustur(sahne: Scene): EgitmenModeli {
  const aglar: Mesh[] = [];
  const kok = new TransformNode("egitmen", sahne);
  const govde = new TransformNode("egitmenGovde", sahne);
  govde.parent = kok;

  const renkler = {
    panco: duzRenk(sahne, "egitmenPanco", 0.11, 0.52, 0.53),
    gomlek: duzRenk(sahne, "egitmenGomlek", 0.93, 0.9, 0.82),
    pantolon: duzRenk(sahne, "egitmenPantolon", 0.24, 0.27, 0.38),
    cizme: duzRenk(sahne, "egitmenCizme", 0.4, 0.25, 0.15),
    atki: duzRenk(sahne, "egitmenAtki", 0.93, 0.7, 0.18),
    ten: duzRenk(sahne, "egitmenTen", 0.94, 0.77, 0.63),
    sac: duzRenk(sahne, "egitmenSac", 0.22, 0.14, 0.1),
    goz: duzRenk(sahne, "egitmenGoz", 0.12, 0.1, 0.1),
    heybe: duzRenk(sahne, "egitmenHeybe", 0.58, 0.38, 0.2),
    kilim: duzRenk(sahne, "egitmenKilim", 0.82, 0.33, 0.26),
  };

  const ekle = (ag: Mesh, ebeveyn: TransformNode, malzeme: keyof typeof renkler, x: number, y: number, z: number): Mesh => {
    ag.parent = ebeveyn;
    ag.position.set(x, y, z);
    ag.material = renkler[malzeme];
    ag.isPickable = false;
    aglar.push(ag);
    return ag;
  };
  const kutu = (ad: string, en: number, boy: number, derinlik: number): Mesh =>
    MeshBuilder.CreateBox(ad, { width: en, height: boy, depth: derinlik }, sahne);
  const eklem = (ad: string, x: number, y: number, z: number): TransformNode => {
    const dugum = new TransformNode(ad, sahne);
    dugum.parent = govde;
    dugum.position.set(x, y, z);
    return dugum;
  };

  // Bacaklar: kalçadan dönen eklemler.
  const bacak = (ad: string, x: number): TransformNode => {
    const kalca = eklem(`${ad}Kalca`, x, 0.7, 0);
    ekle(kutu(`${ad}Bacak`, 0.16, 0.58, 0.18), kalca, "pantolon", 0, -0.29, 0);
    ekle(kutu(`${ad}Cizme`, 0.18, 0.16, 0.28), kalca, "cizme", 0, -0.62, 0.04);
    return kalca;
  };
  const solBacak = bacak("sol", -0.12);
  const sagBacak = bacak("sag", 0.12);

  // Gövde: aşağı doğru genişleyen panço.
  const panco = MeshBuilder.CreateCylinder(
    "panco",
    { height: 0.6, diameterTop: 0.3, diameterBottom: 0.62, tessellation: 6 },
    sahne,
  );
  panco.convertToFlatShadedMesh();
  ekle(panco, govde, "panco", 0, 0.98, 0);

  // Kollar: omuzdan dönen eklemler.
  const kol = (ad: string, x: number): TransformNode => {
    const omuz = eklem(`${ad}Omuz`, x, 1.2, 0);
    ekle(kutu(`${ad}Kol`, 0.1, 0.44, 0.1), omuz, "gomlek", 0, -0.22, 0);
    ekle(kutu(`${ad}El`, 0.09, 0.09, 0.09), omuz, "ten", 0, -0.48, 0);
    return omuz;
  };
  const solKol = kol("sol", -0.26);
  const sagKol = kol("sag", 0.26);

  // Atkı: boyunda halka, arkada sallanan uç.
  const atki = MeshBuilder.CreateCylinder("atki", { height: 0.11, diameter: 0.33, tessellation: 8 }, sahne);
  atki.convertToFlatShadedMesh();
  ekle(atki, govde, "atki", 0, 1.3, 0);
  const atkiUcu = eklem("atkiUcu", 0.09, 1.3, -0.15);
  ekle(kutu("atkiUcKumas", 0.1, 0.34, 0.035), atkiUcu, "atki", 0, -0.17, 0);

  // Baş, saç ve gözler.
  const bas = MeshBuilder.CreateIcoSphere("bas", { radius: 0.19, subdivisions: 2, flat: true }, sahne);
  ekle(bas, govde, "ten", 0, 1.52, 0);
  const sac = MeshBuilder.CreateIcoSphere("sac", { radius: 0.2, subdivisions: 2, flat: true }, sahne);
  sac.scaling.set(1.04, 0.82, 1.06);
  ekle(sac, govde, "sac", 0, 1.58, -0.035);
  const topuz = ekle(kutu("sacTopuz", 0.1, 0.12, 0.1), govde, "sac", 0, 1.56, -0.22);
  topuz.rotation.x = 0.5;
  ekle(kutu("solGoz", 0.035, 0.055, 0.02), govde, "goz", -0.07, 1.51, 0.178);
  ekle(kutu("sagGoz", 0.035, 0.055, 0.02), govde, "goz", 0.07, 1.51, 0.178);

  // Heybe ve üstüne bağlı dürülmüş kilim.
  ekle(kutu("heybe", 0.3, 0.32, 0.15), govde, "heybe", 0, 1.0, -0.27);
  const kilim = MeshBuilder.CreateCylinder("kilim", { height: 0.36, diameter: 0.12, tessellation: 8 }, sahne);
  kilim.rotation.z = Math.PI / 2;
  ekle(kilim, govde, "kilim", 0, 1.22, -0.27);

  return { kok, govde, solBacak, sagBacak, solKol, sagKol, atkiUcu, aglar };
}

/** Oyuncunun yönettiği eğitmen: model, hareket ve yürüyüş canlandırması. */
export class Egitmen {
  x = EGITMEN_BASLANGIC.x;
  z = EGITMEN_BASLANGIC.z;
  /** Baktığı yön (radyan); 0 iken +Z'ye bakar. */
  yon = 0;
  /** O anki gerçek hızı (metre/saniye). */
  hiz = 0;

  private hizX = 0;
  private hizZ = 0;
  private adimFazi = 0;
  private zaman = 0;
  private readonly model: EgitmenModeli;

  constructor(
    sahne: Scene,
    private readonly dunya: Dunya,
  ) {
    this.model = modelOlustur(sahne);
    for (const ag of this.model.aglar) dunya.golgeler.addShadowCaster(ag);
    this.model.kok.position.set(this.x, this.zeminYuksekligi(), this.z);
  }

  /** Eğitmenin ayaklarının bulunduğu nokta. */
  get konum(): Vector3 {
    return this.model.kok.position;
  }

  /**
   * Eğitmeni bir kare ilerletir.
   * @param niyetX İstenen hareket yönünün X bileşeni (dünya ekseninde, boyu en fazla 1).
   * @param niyetZ İstenen hareket yönünün Z bileşeni.
   * @param kos Koşma tuşu basılı mı.
   */
  guncelle(dt: number, niyetX: number, niyetZ: number, kos: boolean): void {
    if (dt <= 0) return;
    this.zaman += dt;

    const niyetVar = Math.hypot(niyetX, niyetZ) > 0.01;
    const hedefHiz = kos ? KOSU_HIZI : YURUME_HIZI;
    const ivme = yumusatma(niyetVar ? 11 : 15, dt);
    this.hizX += (niyetX * hedefHiz - this.hizX) * ivme;
    this.hizZ += (niyetZ * hedefHiz - this.hizZ) * ivme;

    const varilan = hareketCozumle(
      this.dunya.arazi,
      this.dunya.engeller,
      this.x,
      this.z,
      this.x + this.hizX * dt,
      this.z + this.hizZ * dt,
      YARICAP,
    );
    this.hiz = Math.hypot(varilan.x - this.x, varilan.z - this.z) / dt;
    this.x = varilan.x;
    this.z = varilan.z;

    if (niyetVar) {
      const hedefYon = Math.atan2(niyetX, niyetZ);
      this.yon += aciFarki(hedefYon, this.yon) * yumusatma(13, dt);
    }

    const kok = this.model.kok;
    kok.position.x = this.x;
    kok.position.z = this.z;
    kok.position.y += (this.zeminYuksekligi() - kok.position.y) * yumusatma(22, dt);
    kok.rotation.y = this.yon;

    this.canlandir(dt);
  }

  private zeminYuksekligi(): number {
    return Math.max(this.dunya.arazi.yukseklik(this.x, this.z), SU_SEVIYESI - AZAMI_BATMA);
  }

  /** Yürüyüş, koşu ve bekleme hareketleri. */
  private canlandir(dt: number): void {
    const { govde, solBacak, sagBacak, solKol, sagKol, atkiUcu } = this.model;
    const oran = Math.min(1, this.hiz / KOSU_HIZI);
    const hareketli = this.hiz > 0.15;

    if (hareketli) {
      this.adimFazi += dt * this.hiz * 2.6;
    } else {
      // Dururken bacaklar en yakın dik duruşa döner.
      const kalan = Math.sin(this.adimFazi);
      this.adimFazi -= kalan * yumusatma(12, dt);
    }

    const salinim = Math.sin(this.adimFazi);
    const bacakGenligi = hareketli ? 0.5 + oran * 0.45 : 1;
    const hedefBacak = salinim * bacakGenligi * (hareketli ? 1 : 0.4);
    solBacak.rotation.x = hedefBacak;
    sagBacak.rotation.x = -hedefBacak;

    const nefes = Math.sin(this.zaman * 1.7);
    solKol.rotation.x = -hedefBacak * 0.85;
    sagKol.rotation.x = hedefBacak * 0.85;
    solKol.rotation.z = -0.1 - nefes * 0.015;
    sagKol.rotation.z = 0.1 + nefes * 0.015;

    const ziplama = hareketli ? Math.abs(Math.cos(this.adimFazi)) * 0.05 * (0.4 + oran) : 0;
    govde.position.y = ziplama + (hareketli ? 0 : nefes * 0.006);
    govde.rotation.x += (oran * 0.2 - govde.rotation.x) * yumusatma(8, dt);

    const hedefAtki = 0.22 + oran * 1.0 + Math.sin(this.zaman * 5.5) * (0.04 + oran * 0.1);
    atkiUcu.rotation.x += (hedefAtki - atkiUcu.rotation.x) * yumusatma(9, dt);
  }
}
