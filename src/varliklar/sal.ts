import { Color3, Mesh, MeshBuilder, StandardMaterial, TransformNode, Vector3, VertexData, type Scene } from "@babylonjs/core";
import { birlestir, boya } from "../cekirdek/ag";
import { duzRenk, isiyanRenk } from "../cekirdek/malzeme";
import { kistir, yumusatma } from "../cekirdek/matematik";
import { SAL_DERINLIGI, deniz } from "../dunya/deniz";
import type { Dunya } from "../dunya/dunya";
import { hareketCozumle, type HareketSiniri } from "../dunya/hareket";
import { ruzgar } from "../dunya/hava";
import { YAPIM_SURESI, YELKEN_HIZI, salIlerlet } from "../kurallar/sal";

/** Güvertenin su yüzeyinden yüksekliği (metre). */
const GUVERTE = 0.2;
/** Salın yarı boyu ve yarı eni; dalgayı bu uçlarından yakalar. */
const YARI_BOY = 1.8;
const YARI_EN = 1.2;
const YARICAP = 1.5;
/** Sal yalnızca altında yeterli su olan yerde gider. */
const SAL_SINIRI: HareketSiniri = {
  azamiSuDerinligi: Infinity,
  azamiTirmanma: Infinity,
  enAzSuDerinligi: SAL_DERINLIGI,
};

type Renk = readonly [number, number, number];
const TOMRUK: readonly Renk[] = [
  [0.55, 0.38, 0.22],
  [0.62, 0.43, 0.26],
  [0.5, 0.34, 0.2],
];
const KESIT: Renk = [0.83, 0.68, 0.45];
const HALAT: Renk = [0.86, 0.77, 0.55];
const DIREK: Renk = [0.45, 0.3, 0.18];

/** Kurulurken sırayla yerine düşen parça. */
interface Parca {
  dugum: TransformNode;
  /** Kurulumun neresinde yerine oturduğu (0–1). */
  esik: number;
  y: number;
  oturdu: boolean;
}

/** Bez: direkten sereninin ucuna gerilen, rüzgârla şişen üçgen yelken. */
function yelkenAgi(sahne: Scene): Mesh {
  const ALT: readonly [number, number] = [0, 0.95];
  const UST: readonly [number, number] = [0, 3.15];
  const UC: readonly [number, number] = [-1.75, 1.05];
  const BOLUM = 7;
  const konumlar: number[] = [];
  const renkler: number[] = [];
  const nokta = (i: number, j: number): [number, number, number] => {
    // i: serenin ucuna doğru, j: direğin tepesine doğru.
    const u = i / BOLUM;
    const v = j / BOLUM;
    const w = 1 - u - v;
    const sis = Math.sin(Math.PI * Math.min(1, u + 0.12)) * (w * 1.4 + v) * 0.62;
    return [ALT[0] * w + UC[0] * u + UST[0] * v, ALT[1] * w + UC[1] * u + UST[1] * v, sis];
  };
  const ucgen = (a: [number, number], b: [number, number], c: [number, number]): void => {
    const kat = a[1];
    // Kilim gibi yatay kuşaklar: krem, arada camgöbeği ve kiremit.
    const renk: Renk = kat === 2 ? [0.12, 0.52, 0.53] : kat === 4 ? [0.82, 0.35, 0.24] : [0.95, 0.91, 0.8];
    for (const [i, j] of [a, b, c]) {
      konumlar.push(...nokta(i, j));
      renkler.push(renk[0], renk[1], renk[2], 1);
    }
  };
  for (let j = 0; j < BOLUM; j++) {
    for (let i = 0; i + j < BOLUM; i++) {
      ucgen([i, j], [i + 1, j], [i, j + 1]);
      if (i + j + 1 < BOLUM) ucgen([i + 1, j], [i + 1, j + 1], [i, j + 1]);
    }
  }
  const veri = new VertexData();
  veri.positions = konumlar;
  veri.colors = renkler;
  veri.indices = konumlar.filter((_, i) => i % 3 === 0).map((_, i) => i);
  veri.normals = [];
  VertexData.ComputeNormals(konumlar, veri.indices, veri.normals);
  const ag = new Mesh("salYelkeni", sahne);
  veri.applyToMesh(ag);
  const malzeme = new StandardMaterial("salYelkenMalzemesi", sahne);
  malzeme.specularColor = Color3.Black();
  malzeme.backFaceCulling = false;
  malzeme.twoSidedLighting = true;
  // İnce bezden güneş biraz geçer.
  malzeme.emissiveColor = new Color3(0.14, 0.13, 0.11);
  ag.material = malzeme;
  ag.isPickable = false;
  return ag;
}

/** Eğitmenin topladığı odunla yaptığı, yelkenli ve kürekli sal. Pruvası +Z yönündedir. */
export class Sal {
  x: number;
  z: number;
  /** Pruvanın baktığı yön (radyan). */
  yon: number;
  hiz = 0;
  /** Pruvanın kalkması ve yana yatma (radyan). */
  burun = 0;
  yalpa = 0;
  readonly kok: TransformNode;
  /** Kürek çekişinin fazı; eğitmenin kolları da bunu izler. */
  kurekFazi = 0;
  /** Yelkenin açıklığı: 0 toplanmış, 1 dolu. */
  yelken = 0;

  private yapim = 0;
  private readonly parcalar: Parca[] = [];
  private readonly aglar: Mesh[] = [];
  private readonly kurek: TransformNode;
  private readonly yelkenDugumu: TransformNode;
  private readonly flama: TransformNode;
  private istek: { yon: number | null; yelkenli: boolean } = { yon: null, yelkenli: false };

  /** @param parcaOturunca Kurulurken bir parça yerine düşünce çağrılır. */
  constructor(
    sahne: Scene,
    private readonly dunya: Dunya,
    x: number,
    z: number,
    yon: number,
    private readonly parcaOturunca: () => void,
  ) {
    this.x = x;
    this.z = z;
    this.yon = yon;
    this.kok = new TransformNode("sal", sahne);
    this.kok.rotation.y = yon;
    const ahsap = duzRenk(sahne, "salAhsabi", 1, 1, 1);

    const parca = (ad: string, aglar: Mesh[], esik: number, ebeveyn = this.kok): TransformNode => {
      const dugum = new TransformNode(ad, sahne);
      dugum.parent = ebeveyn;
      const ag = birlestir(ad, aglar, ahsap);
      ag.parent = dugum;
      this.agEkle(ag);
      this.parcalar.push({ dugum, esik, y: 0, oturdu: false });
      dugum.setEnabled(false);
      return dugum;
    };
    const kutu = (en: number, boy: number, derin: number, renk: Renk, kx: number, ky: number, kz: number): Mesh => {
      const ag = boya(MeshBuilder.CreateBox("k", { width: en, height: boy, depth: derin }, sahne), renk);
      ag.position.set(kx, ky, kz);
      return ag;
    };
    const tomruk = (cap: number, boy: number, renk: Renk, kenar = 9): Mesh =>
      boya(MeshBuilder.CreateCylinder("t", { height: boy, diameter: cap, tessellation: kenar }, sahne), renk);

    // Yedi tomruk: boyları ve tonları birbirini tutmaz, uçlarında açık renk kesit görünür.
    for (let i = 0; i < 7; i++) {
      const boy = 3.7 + ((i * 37) % 5) * 0.12;
      const kayma = (((i * 53) % 7) - 3) * 0.045;
      const kx = (i - 3) * 0.37;
      const govde = tomruk(0.37, boy, TOMRUK[i % 3]!);
      govde.rotation.x = Math.PI / 2;
      govde.position.set(kx, -0.17, kayma);
      const uclar = [1, -1].map((yan) => {
        const kesit = tomruk(0.29, 0.02, KESIT);
        kesit.rotation.x = Math.PI / 2;
        kesit.position.set(kx, -0.17, kayma + (yan * boy) / 2);
        return kesit;
      });
      parca(`salTomruk${i}`, [govde, ...uclar], 0.05 + i * 0.09);
    }
    // Tomrukları bağlayan iki kalas ve halat dolamaları.
    parca(
      "salKalas",
      [-1.35, 1.35].flatMap((kz) => [
        kutu(2.62, 0.07, 0.2, TOMRUK[1]!, 0, 0.03, kz),
        ...[-1.1, -0.37, 0.37, 1.1].map((kx) => kutu(0.09, 0.1, 0.27, HALAT, kx, 0.03, kz)),
      ]),
      0.7,
    );

    // Direk, yelkenin ardı görünsün diye bir yanda durur; seren dışarı taşar.
    const direk = tomruk(0.12, 3.4, DIREK, 7);
    direk.position.set(-0.72, 1.62, 0.7);
    const seren = tomruk(0.07, 1.95, DIREK, 6);
    seren.rotation.z = Math.PI / 2 - 0.06;
    seren.position.set(-1.6, 0.97, 0.7);
    const dugumler = [0.95, 3.1].map((ky) => kutu(0.17, 0.08, 0.17, HALAT, -0.72, ky, 0.7));
    parca("salDirek", [direk, seren, ...dugumler], 0.8);
    this.yelkenDugumu = new TransformNode("salYelkenDugumu", sahne);
    this.yelkenDugumu.parent = this.kok;
    this.yelkenDugumu.position.set(-0.72, 0, 0.72);
    const yelken = yelkenAgi(sahne);
    yelken.parent = this.yelkenDugumu;
    this.agEkle(yelken);
    this.parcalar.push({ dugum: this.yelkenDugumu, esik: 0.9, y: 0, oturdu: false });
    this.yelkenDugumu.setEnabled(false);

    // Direğin tepesinde rüzgârı gösteren flama, altında gece yanan fener.
    this.flama = parca("salFlama", [kutu(0.02, 0.16, 0.5, [0.93, 0.7, 0.18], 0, 0, 0.27)], 0.92);
    this.flama.position.set(-0.72, 3.24, 0.7);
    this.parcalar.at(-1)!.y = 3.24;
    const fener = MeshBuilder.CreatePolyhedron("salFeneri", { type: 1, size: 0.09 }, sahne);
    fener.material = isiyanRenk(sahne, "salFeneriRengi", 1, 0.78, 0.36);
    fener.position.set(-0.52, 1.72, 0.7);
    fener.parent = this.parcalar.find(({ dugum }) => dugum.name === "salDirek")!.dugum;
    this.agEkle(fener);

    // Kürek: kıçta, eğitmenin elinin altında.
    const sap = tomruk(0.06, 2.7, DIREK, 6);
    const pala = kutu(0.24, 0.62, 0.05, TOMRUK[1]!, 0, -1.45, 0);
    this.kurek = parca("salKurek", [sap, pala], 0.95);
    this.kurek.position.set(0.95, 0.62, -1.25);
    this.parcalar.at(-1)!.y = 0.62;
    this.yerlestir(1);
  }

  private agEkle(ag: Mesh): void {
    ag.receiveShadows = true;
    ag.isPickable = false;
    this.dunya.golgeler.addShadowCaster(ag);
    this.aglar.push(ag);
  }

  /** Kurulumu bitti, binilebilir mi. */
  get hazir(): boolean {
    return this.yapim >= 1;
  }

  /** Dümene verilen komut; her karede yeniden verilir. */
  sur(yon: number | null, yelkenli: boolean): void {
    this.istek = { yon, yelkenli };
  }

  /** Güvertedeki bir noktanın dünyadaki yeri. */
  guvertedeki(x: number, z: number, sonuc: Vector3): Vector3 {
    sonuc.set(x, 0.02, z);
    return Vector3.TransformCoordinatesToRef(sonuc, this.kok.computeWorldMatrix(true), sonuc);
  }

  guncelle(dt: number): void {
    if (dt <= 0) return;
    if (this.yapim < 1) this.kur(dt);

    const { yon: istekYonu, yelkenli } = this.istek;
    this.istek = { yon: null, yelkenli: false };
    const yeni = salIlerlet(this, dt, istekYonu, yelkenli, ruzgar.yon);
    this.yon = yeni.yon;
    this.hiz = yeni.hiz;
    if (this.hiz > 0) {
      const varilan = hareketCozumle(
        this.dunya.arazi,
        this.dunya.engeller,
        this.x,
        this.z,
        this.x + Math.sin(this.yon) * this.hiz * dt,
        this.z + Math.cos(this.yon) * this.hiz * dt,
        YARICAP,
        SAL_SINIRI,
      );
      const gercek = Math.hypot(varilan.x - this.x, varilan.z - this.z) / dt;
      // Kıyıya ya da kayaya dayanan sal hızını yitirir.
      if (gercek < this.hiz * 0.7) this.hiz += (gercek - this.hiz) * yumusatma(8, dt);
      this.x = varilan.x;
      this.z = varilan.z;
    }

    this.yelken += ((yelkenli && istekYonu !== null ? 1 : 0) - this.yelken) * yumusatma(2.2, dt);
    const sisme = 0.25 + this.yelken * (0.75 + ruzgar.siddet * 0.35 + Math.sin(deniz.zaman * 3.1) * 0.06);
    this.yelkenDugumu.scaling.set(0.16 + this.yelken * 0.84, 1, sisme);
    this.flama.rotation.y = ruzgar.yon - this.yon + Math.sin(deniz.zaman * 7) * 0.22;

    // Kürek çekerken pala suya girip çıkar; yelkenle giderken dümen olur.
    const cekis = istekYonu !== null && !yelkenli ? 1 : 0;
    this.kurekFazi += dt * (cekis ? 3.4 : 0);
    const salla = cekis * Math.sin(this.kurekFazi);
    this.kurek.rotation.x += (0.42 + salla * 0.42 - this.kurek.rotation.x) * yumusatma(8, dt);
    this.kurek.rotation.z += (-0.3 + cekis * Math.cos(this.kurekFazi) * 0.16 - this.kurek.rotation.z) * yumusatma(8, dt);

    this.yerlestir(yumusatma(5, dt));
  }

  /** Salı dalganın üstüne oturtur: dört ucundan hangisi yükselirse o yana yatar. */
  private yerlestir(yumusaklik: number): void {
    const ileriX = Math.sin(this.yon);
    const ileriZ = Math.cos(this.yon);
    const yuzey = (ileri: number, yan: number): number => {
      const x = this.x + ileriX * ileri + ileriZ * yan;
      const z = this.z + ileriZ * ileri - ileriX * yan;
      return deniz.yuzey(x, z, this.dunya.arazi.suDerinligi(x, z));
    };
    const on = yuzey(YARI_BOY, 0);
    const arka = yuzey(-YARI_BOY, 0);
    const sag = yuzey(0, YARI_EN);
    const sol = yuzey(0, -YARI_EN);
    const oran = kistir(this.hiz / YELKEN_HIZI, 0, 1);
    this.burun += (Math.atan2(on - arka, YARI_BOY * 2) * 1.5 + oran * 0.035 - this.burun) * yumusaklik;
    this.yalpa += (Math.atan2(sag - sol, YARI_EN * 2) * 1.3 + this.yelken * 0.05 - this.yalpa) * yumusaklik;
    const y = (on + arka + sag + sol) / 4 + GUVERTE;
    this.kok.position.set(this.x, y, this.z);
    this.kok.rotation.set(-this.burun, this.yon, this.yalpa);
  }

  /** Kurulum: her parça sırası gelince yukarıdan düşüp yerine oturur. */
  private kur(dt: number): void {
    this.yapim = Math.min(1, this.yapim + dt / YAPIM_SURESI);
    for (const parca of this.parcalar) {
      const t = kistir((this.yapim - parca.esik + 0.07) / 0.07, 0, 1);
      if (t <= 0) continue;
      parca.dugum.setEnabled(true);
      parca.dugum.position.y = parca.y + (1 - t * t) * 1.3;
      if (t >= 1 && !parca.oturdu) {
        parca.oturdu = true;
        this.parcaOturunca();
      }
    }
  }

  kaldir(): void {
    for (const ag of this.aglar) this.dunya.golgeler.removeShadowCaster(ag);
    this.kok.dispose();
  }
}
