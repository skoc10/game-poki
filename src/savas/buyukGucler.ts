import {
  Color3,
  Color4,
  Mesh,
  MeshBuilder,
  ParticleSystem,
  Quaternion,
  StandardMaterial,
  Vector3,
  type Scene,
} from "@babylonjs/core";
import { kistir } from "../cekirdek/matematik";
import { ses } from "../cekirdek/ses";
import { SU_SEVIYESI } from "../dunya/arazi";
import type { Dunya } from "../dunya/dunya";
import type { Yaren } from "../varliklar/yaren";
import type { GucEfekti } from "../veri/yarenler";
import { duman, halka, isikYak, kivilcim, parcacikSistemi, savrulan, surec, toz } from "./efektler";
import { ELEMENT_ISIGI, dikit, simsek } from "./elementEfektleri";
import type { GucYolu } from "./gucMermisi";

/** Ağır güçlerin ortak yanı: atan, hedef ve zemin. */
abstract class AgirGuc implements GucYolu {
  vardi = false;
  sondu = false;
  protected gecen = 0;
  readonly konum = { x: 0, y: 0, z: 0 };

  constructor(
    protected readonly sahne: Scene,
    protected readonly dunya: Dunya,
    readonly atan: Yaren,
    readonly hedef: Yaren,
    protected readonly efekt: GucEfekti,
    protected readonly boyut: number,
  ) {
    const orta = atan.govdeOrtasi;
    this.konum.x = orta.x;
    this.konum.y = orta.y;
    this.konum.z = orta.z;
  }

  abstract guncelle(dt: number): void;
  abstract kaldir(): void;

  protected zemin(x: number, z: number): number {
    return Math.max(this.dunya.arazi.yukseklik(x, z), SU_SEVIYESI);
  }

  protected konumla(x: number, y: number, z: number): void {
    this.konum.x = x;
    this.konum.y = y;
    this.konum.z = z;
  }
}

/** Gücün ağızdan çıktığı nokta: gövdenin önü, biraz yukarısı. */
function agiz(yaren: Yaren, hedef: Yaren): Vector3 {
  const orta = yaren.govdeOrtasi;
  const yon = Math.atan2(hedef.x - yaren.x, hedef.z - yaren.z);
  const ileri = yaren.yaricap * 1.15 + 0.15;
  const boy = yaren.gorunum.boy * yaren.olcek;
  return new Vector3(orta.x + Math.sin(yon) * ileri, orta.y + boy * 0.12, orta.z + Math.cos(yon) * ileri);
}

/** Soluk: ağızdan püskürüp rakibi içine alan kesintisiz akım. */
class Soluk extends AgirGuc {
  private static readonly VARIS = 0.32;
  private static readonly SURE = 0.95;
  private readonly bitir: () => void;

  constructor(...arg: ConstructorParameters<typeof AgirGuc>) {
    super(...arg);
    const { sahne, atan, hedef, efekt, boyut } = this;
    const malzeme = (ad: string, renk: readonly [number, number, number], alfa: number): StandardMaterial => {
      const yeni = new StandardMaterial(ad, sahne);
      yeni.diffuseColor = Color3.Black();
      yeni.specularColor = Color3.Black();
      yeni.emissiveColor = new Color3(renk[0], renk[1], renk[2]);
      yeni.disableLighting = true;
      yeni.alphaMode = 1;
      yeni.alpha = alfa;
      return yeni;
    };
    const dis = malzeme("solukDis", efekt.renk, 0.38);
    const ic = malzeme("solukIc", [1, 0.94, 0.7], 0.75);
    // Ağızda dar, rakibe doğru açılan iki iç içe koni.
    const koni = (ad: string, dar: number, genis: number, yuzey: StandardMaterial): Mesh => {
      const ag = MeshBuilder.CreateCylinder(ad, { height: 1, diameterBottom: dar, diameterTop: genis, tessellation: 10, cap: Mesh.NO_CAP }, sahne);
      ag.rotationQuaternion = new Quaternion();
      ag.material = yuzey;
      ag.isPickable = false;
      return ag;
    };
    const aglar = [koni("solukDis", 0.22, 1.1, dis), koni("solukIc", 0.12, 0.5, ic)];

    const cikis = agiz(atan, hedef);
    const taneler = parcacikSistemi(sahne, "soluk", 700, efekt.renk);
    taneler.blendMode = ParticleSystem.BLENDMODE_ADD;
    taneler.emitter = cikis;
    taneler.minEmitBox = new Vector3(-0.06, -0.06, -0.06);
    taneler.maxEmitBox = new Vector3(0.06, 0.06, 0.06);
    taneler.addSizeGradient(0, 0.14 * boyut, 0.22 * boyut);
    taneler.addSizeGradient(1, 0.7 * boyut, 1.05 * boyut);
    taneler.addColorGradient(0, new Color4(1, 0.95, 0.7, 0.7));
    taneler.addColorGradient(0.4, new Color4(efekt.iz[0], efekt.iz[1], efekt.iz[2], 0.5));
    taneler.addColorGradient(0.8, new Color4(efekt.renk[0], efekt.renk[1], efekt.renk[2], 0.3));
    taneler.addColorGradient(1, new Color4(0.2, 0.1, 0.08, 0));
    taneler.emitRate = 420;
    taneler.minLifeTime = 0.3;
    taneler.maxLifeTime = 0.42;
    taneler.disposeOnStop = true;
    taneler.start();

    const yon = new Vector3();
    const yan = new Vector3();
    let isikSayaci = 0;
    this.bitir = surec(
      sahne,
      Soluk.SURE,
      (oran, gecen, dt) => {
        cikis.copyFrom(agiz(atan, hedef));
        const varis = hedef.govdeOrtasi;
        yon.set(varis.x - cikis.x, varis.y - cikis.y, varis.z - cikis.z);
        const uzaklik = yon.length() || 1;
        yon.scaleInPlace(1 / uzaklik);
        const uzama = Math.min(1, gecen / Soluk.VARIS);
        const boy = uzaklik * uzama;
        const sonme = Math.max(0, (oran - 0.72) / 0.28);
        aglar.forEach((ag, i) => {
          ag.position.set(cikis.x + yon.x * boy * 0.5, cikis.y + yon.y * boy * 0.5, cikis.z + yon.z * boy * 0.5);
          Quaternion.FromUnitVectorsToRef(Vector3.UpReadOnly, yon, ag.rotationQuaternion!);
          const nabiz = (1 + Math.sin(gecen * 60 + i * 2) * 0.13) * boyut * (1 - sonme);
          ag.scaling.set(Math.max(0.01, nabiz), Math.max(0.01, boy), Math.max(0.01, nabiz));
        });
        dis.alpha = 0.38 * (1 - sonme);
        ic.alpha = 0.75 * (1 - sonme);
        // Taneler akımın içinde rakibe doğru koşar.
        yan.set(yon.z, 0, -yon.x);
        const hiz = uzaklik * 2.7;
        taneler.direction1.copyFrom(yon).subtractInPlace(yan.scale(0.13)).addInPlaceFromFloats(0, -0.07, 0);
        taneler.direction2.copyFrom(yon).addInPlace(yan.scale(0.13)).addInPlaceFromFloats(0, 0.1, 0);
        taneler.minEmitPower = hiz * 0.85;
        taneler.maxEmitPower = hiz * 1.1;
        if (oran > 0.72) taneler.emitRate = 0;
        this.konumla(cikis.x + yon.x * boy, cikis.y + yon.y * boy, cikis.z + yon.z * boy);
        isikSayaci -= dt;
        if (isikSayaci <= 0 && oran < 0.75) {
          isikSayaci = 0.06;
          isikYak(sahne, this.konum.x, this.konum.y, this.konum.z, ELEMENT_ISIGI[atan.tur.element], 2.6, 0.3);
        }
      },
      () => {
        for (const ag of aglar) ag.dispose();
        dis.dispose();
        ic.dispose();
        taneler.stop();
      },
    );
  }

  guncelle(dt: number): void {
    this.gecen += dt;
    if (this.gecen >= Soluk.VARIS) this.vardi = true;
  }

  kaldir(): void {
    this.bitir();
  }
}

/** Yer yarığı: atandan rakibe doğru yerden art arda dikitler fışkırır. */
class Yarik extends AgirGuc {
  private static readonly HIZ = 13;
  private yol = 0;
  private sonrakiDikit = 0;
  private taraf = 1;

  guncelle(dt: number): void {
    if (this.vardi) return;
    this.gecen += dt;
    const { atan, hedef } = this;
    const dx = hedef.x - atan.x;
    const dz = hedef.z - atan.z;
    const uzaklik = Math.hypot(dx, dz) || 1;
    const baslangic = atan.yaricap + 0.4;
    const bitis = Math.max(baslangic + 0.1, uzaklik - hedef.yaricap * 0.6);
    this.yol += Yarik.HIZ * dt;
    const yer = Math.min(bitis, baslangic + this.yol);
    const yonX = dx / uzaklik;
    const yonZ = dz / uzaklik;
    const x = atan.x + yonX * yer;
    const z = atan.z + yonZ * yer;
    this.konumla(x, this.zemin(x, z) + 0.6, z);
    if (yer >= this.sonrakiDikit) {
      this.sonrakiDikit = yer + 0.5 + 0.18 * this.boyut;
      this.taraf *= -1;
      const element = atan.tur.element;
      const yonu = Math.atan2(dx, dz);
      // Dikitler ilerledikçe büyür; iki yana doğru eğilir.
      const buyume = 0.55 + 0.65 * ((yer - baslangic) / Math.max(0.1, bitis - baslangic));
      for (const yan of [this.taraf, -this.taraf]) {
        const kayma = yan * (0.16 + Math.random() * 0.22) * this.boyut;
        const px = x + Math.cos(yonu) * kayma;
        const pz = z - Math.sin(yonu) * kayma;
        const boy = (yan === this.taraf ? 1.25 : 0.7) * buyume * this.boyut * (0.85 + Math.random() * 0.3);
        dikit(this.sahne, element, px, this.zemin(px, pz), pz, boy, 0.34 * this.boyut * buyume, 0.38, yonu + yan * 0.7, 0.55);
      }
      if (element === "ayaz") duman(this.sahne, x, this.konum.y - 0.4, z, [0.88, 0.96, 1], 3, 0.7 * this.boyut, 0.7);
      else if (element === "filiz") savrulan(this.sahne, x, this.konum.y, z, [0.5, 0.78, 0.3], 6, 0.8, 1.5);
      else toz(this.sahne, x, this.konum.y - 0.6, z, 5, this.boyut);
      isikYak(this.sahne, x, this.konum.y, z, ELEMENT_ISIGI[element], 1.1, 0.25);
      ses.konumda(x, z, () => ses.dikitCikisi(element));
    }
    if (yer >= bitis) this.vardi = true;
  }

  kaldir(): void {
    this.sondu = true;
  }
}

/** Yıldırım: rakibin üstünde bulut toplanır, bir an sonra gökten şimşek iner. */
class Yildirim extends AgirGuc {
  private static readonly GECIKME = 0.62;
  private cakti = 0;

  constructor(...arg: ConstructorParameters<typeof AgirGuc>) {
    super(...arg);
    const { hedef } = this;
    const zemin = this.zemin(hedef.x, hedef.z);
    halka(this.sahne, hedef.x, zemin + 0.15, hedef.z, this.efekt.renk, hedef.yaricap + 1.1, Yildirim.GECIKME);
    this.bulut();
  }

  private bulut(): void {
    const { x, z } = this.hedef;
    const y = this.zemin(x, z) + 7.5 * Math.max(1, this.boyut * 0.8);
    this.konumla(x, y * 0.4 + this.hedef.govdeOrtasi.y * 0.6, z);
    duman(this.sahne, x, y, z, [0.3, 0.28, 0.4], 9, 2.2 * this.boyut, 1);
  }

  guncelle(dt: number): void {
    if (this.vardi) return;
    this.gecen += dt;
    const { hedef } = this;
    const zemin = this.zemin(hedef.x, hedef.z);
    const tepe = zemin + 7.5 * Math.max(1, this.boyut * 0.8);
    // Bulutun içinde önce küçük çakmalar olur.
    if (this.cakti < 2 && this.gecen > 0.2 + this.cakti * 0.18) {
      this.cakti++;
      this.bulut();
      const yan = (Math.random() - 0.5) * 3;
      simsek(this.sahne, new Vector3(hedef.x - yan, tepe, hedef.z), new Vector3(hedef.x + yan, tepe - 0.6, hedef.z + yan), this.efekt.renk, 0.03, 0.14);
      isikYak(this.sahne, hedef.x, tepe - 2, hedef.z, this.efekt.renk, 1.4, 0.15);
    }
    if (this.gecen < Yildirim.GECIKME) return;
    this.vardi = true;
    const son = new Vector3(hedef.x, zemin, hedef.z);
    simsek(this.sahne, new Vector3(hedef.x + 0.6, tepe + 1.5, hedef.z - 0.4), son, this.efekt.renk, 0.09 * this.boyut, 0.42);
    simsek(this.sahne, new Vector3(hedef.x - 0.9, tepe + 1, hedef.z + 0.5), son, this.efekt.renk, 0.04 * this.boyut, 0.3);
    kivilcim(this.sahne, hedef.x, zemin + 0.3, hedef.z, this.efekt.iz, 44, 1.3);
  }

  kaldir(): void {
    this.sondu = true;
  }
}

/** Dev dalga: rakibe doğru büyüyerek yürüyen, tepesi kıvrılan su duvarı. */
class DevDalga extends AgirGuc {
  private static readonly HIZ = 10.5;
  private readonly ag: Mesh;
  private readonly malzeme: StandardMaterial;
  private yol = 0;
  private ilkUzaklik = 0;
  private kopukSayaci = 0;

  constructor(...arg: ConstructorParameters<typeof AgirGuc>) {
    super(...arg);
    const { sahne, atan, hedef, efekt } = this;
    // Kesit: arkada yatık, tepede öne kıvrılan bir dalga.
    const kesit = [
      [-1.1, 0],
      [-0.62, 0.42],
      [-0.2, 0.86],
      [0.12, 1.04],
      [0.38, 0.98],
      [0.5, 0.78],
      [0.36, 0.72],
      [0.16, 0.5],
      [0.1, 0],
    ] as const;
    const seritler: Vector3[][] = [];
    for (let i = 0; i <= 10; i++) {
      const u = (i / 10) * 2 - 1;
      const yukselme = 1 - u * u * 0.72;
      seritler.push(kesit.map(([kz, ky]) => new Vector3(u * 1.5, ky * yukselme, kz * (0.55 + yukselme * 0.45) - u * u * 0.5)));
    }
    this.ag = MeshBuilder.CreateRibbon("devDalga", { pathArray: seritler, sideOrientation: Mesh.DOUBLESIDE }, sahne);
    this.ag.convertToFlatShadedMesh();
    this.malzeme = new StandardMaterial("devDalgaMalzemesi", sahne);
    this.malzeme.diffuseColor = new Color3(efekt.renk[0], efekt.renk[1], efekt.renk[2]);
    this.malzeme.emissiveColor = new Color3(efekt.renk[0] * 0.35, efekt.renk[1] * 0.35, efekt.renk[2] * 0.35);
    this.malzeme.specularColor = new Color3(0.6, 0.7, 0.8);
    this.malzeme.alpha = 0.86;
    this.ag.material = this.malzeme;
    this.ag.isPickable = false;
    this.ilkUzaklik = Math.hypot(hedef.x - atan.x, hedef.z - atan.z);
    this.yerlestir();
  }

  private yerlestir(): number {
    const { atan, hedef } = this;
    const dx = hedef.x - atan.x;
    const dz = hedef.z - atan.z;
    const uzaklik = Math.hypot(dx, dz) || 1;
    const yer = Math.min(uzaklik, atan.yaricap * 0.6 + this.yol);
    const x = atan.x + (dx / uzaklik) * yer;
    const z = atan.z + (dz / uzaklik) * yer;
    const zemin = this.zemin(x, z);
    const buyume = kistir(0.35 + (yer / Math.max(1, this.ilkUzaklik)) * 0.85, 0.35, 1.2);
    const boy = Math.max(1.3, hedef.gorunum.boy * hedef.olcek * 0.95, this.boyut * 1.4) * buyume;
    const en = Math.max(1.1, hedef.yaricap * 1.25, this.boyut) * buyume;
    this.ag.position.set(x, zemin - 0.12, z);
    this.ag.rotation.y = Math.atan2(dx, dz);
    this.ag.scaling.set(en, boy, Math.max(1, boy * 0.8));
    this.konumla(x, zemin + boy * 0.6, z);
    return uzaklik - yer;
  }

  guncelle(dt: number): void {
    if (this.vardi) return;
    this.gecen += dt;
    this.yol += DevDalga.HIZ * dt;
    const kalan = this.yerlestir();
    this.kopukSayaci -= dt;
    if (this.kopukSayaci <= 0) {
      this.kopukSayaci = 0.05;
      const { x, y, z } = this.konum;
      savrulan(this.sahne, x, y + 0.5, z, [0.9, 0.97, 1], 7, this.ag.scaling.x * 0.9, 7);
      duman(this.sahne, x, y - this.ag.scaling.y * 0.5, z, [0.85, 0.94, 1], 2, this.ag.scaling.x * 0.6, 0.5);
    }
    if (kalan > this.hedef.yaricap * 0.5 && this.gecen < 3) return;
    this.vardi = true;
    // Dalga rakibin üstünden aşıp dağılır.
    const { ag, malzeme } = this;
    const yon = ag.rotation.y;
    const boy = ag.scaling.y;
    surec(
      this.sahne,
      0.45,
      (oran, _, gecenDt) => {
        ag.position.x += Math.sin(yon) * 6 * gecenDt;
        ag.position.z += Math.cos(yon) * 6 * gecenDt;
        ag.scaling.y = Math.max(0.05, boy * (1 - oran));
        malzeme.alpha = 0.86 * (1 - oran);
      },
      () => this.kaldir(),
    );
  }

  kaldir(): void {
    this.sondu = true;
    this.ag.dispose();
    this.malzeme.dispose();
  }
}

/** Ağır gücü biçimine göre yola çıkarır; biçim sıradan bir mermiyse null döndürür. */
export function agirGucAt(
  sahne: Scene,
  dunya: Dunya,
  atan: Yaren,
  hedef: Yaren,
  efekt: GucEfekti,
  boyut: number,
): GucYolu | null {
  switch (efekt.bicim) {
    case "isin":
      return new Soluk(sahne, dunya, atan, hedef, efekt, boyut);
    case "yarik":
      return new Yarik(sahne, dunya, atan, hedef, efekt, boyut);
    case "yildirim":
      return new Yildirim(sahne, dunya, atan, hedef, efekt, boyut);
    case "dalga":
      return new DevDalga(sahne, dunya, atan, hedef, efekt, boyut);
    default:
      return null;
  }
}
