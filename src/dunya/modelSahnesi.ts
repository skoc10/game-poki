import {
  Matrix,
  Mesh,
  Quaternion,
  Vector3,
  VertexData,
  type Scene,
  type ShadowGenerator,
} from "@babylonjs/core";
import { duzRenk } from "../cekirdek/malzeme";
import type { ModelVerisi } from "../cekirdek/modelVerisi";
import { MODELLER, type ModelKimligi } from "../veri/modeller";
import { bitkiMalzemesi } from "./bitkiRuzgari";
import type { ModelKutuphanesi } from "./modelKutuphanesi";

/** Bir modelin sahnedeki tek kopyası. */
export interface ModelOrnegi {
  model: ModelKimligi;
  x: number;
  y: number;
  z: number;
  /** Dikey eksen çevresinde dönüş (radyan). */
  donus: number;
  olcek: number;
  /** Yüksekliğe ayrıca uygulanan çarpan; verilmezse 1. */
  dikeyOlcek?: number;
  /** Renge uygulanan parlaklık çarpanı; verilmezse 1. */
  ton?: number;
}

let tersSarim: boolean | null = null;

/**
 * Model verisinde her üçgenin köşeleri, (b − a) × (c − a) dışarı bakacak
 * sıradadır. Babylon'un bu sırayı ön yüz sayıp saymadığını, aynı kurala uyan
 * tek bir üçgenin normalini hesaplatarak öğrenir.
 */
function sarimTersMi(): boolean {
  if (tersSarim === null) {
    const normal: number[] = [];
    // a = (0,0,0), b = (0,0,1), c = (1,0,0) için (b − a) × (c − a) yukarı bakar.
    VertexData.ComputeNormals([0, 0, 0, 0, 0, 1, 1, 0, 0], [0, 1, 2], normal);
    tersSarim = normal[1]! < 0;
  }
  return tersSarim;
}

function agOlustur(sahne: Scene, ad: ModelKimligi, veri: ModelVerisi): Mesh {
  const ters = sarimTersMi();
  const indisler = new Uint32Array(veri.ucgenSayisi * 3);
  for (let i = 0; i < veri.ucgenSayisi; i++) {
    indisler[i * 3] = i * 3;
    indisler[i * 3 + 1] = i * 3 + (ters ? 2 : 1);
    indisler[i * 3 + 2] = i * 3 + (ters ? 1 : 2);
  }
  const koseler = new VertexData();
  koseler.positions = veri.konumlar;
  koseler.normals = veri.normaller;
  koseler.colors = veri.renkler;
  koseler.indices = indisler;

  const ag = new Mesh(ad, sahne);
  koseler.applyToMesh(ag);
  ag.material = bitkiMalzemesi(sahne, ad) ?? duzRenk(sahne, "modelMalzemesi", 1, 1, 1);
  ag.receiveShadows = true;
  ag.isPickable = false;
  return ag;
}

/**
 * Verilen kopyaları sahneye dizer. Aynı modelin bütün kopyaları tek ağla
 * çizilir; dönen ağlar, kopyaları topluca oynatmak (örneğin suyla birlikte
 * dalgalandırmak) için kullanılabilir.
 */
export function modelleriDiz(
  sahne: Scene,
  kutuphane: ModelKutuphanesi,
  ornekler: readonly ModelOrnegi[],
  golgeler: ShadowGenerator,
): Mesh[] {
  const gruplar = new Map<ModelKimligi, ModelOrnegi[]>();
  for (const ornek of ornekler) {
    const grup = gruplar.get(ornek.model);
    if (grup) grup.push(ornek);
    else gruplar.set(ornek.model, [ornek]);
  }

  const olcek = new Vector3();
  const donus = new Quaternion();
  const konum = new Vector3();
  const matris = new Matrix();
  const aglar: Mesh[] = [];

  for (const [kimlik, grup] of gruplar) {
    const ag = agOlustur(sahne, kimlik, kutuphane.al(kimlik));
    const matrisler = new Float32Array(grup.length * 16);
    const tonlar = new Float32Array(grup.length * 4);
    let tonlu = false;
    grup.forEach((ornek, i) => {
      olcek.set(ornek.olcek, ornek.olcek * (ornek.dikeyOlcek ?? 1), ornek.olcek);
      Quaternion.RotationYawPitchRollToRef(ornek.donus, 0, 0, donus);
      konum.set(ornek.x, ornek.y, ornek.z);
      Matrix.ComposeToRef(olcek, donus, konum, matris);
      matris.copyToArray(matrisler, i * 16);
      const ton = ornek.ton ?? 1;
      tonlar.set([ton, ton, ton, 1], i * 4);
      if (ton !== 1) tonlu = true;
    });
    ag.thinInstanceSetBuffer("matrix", matrisler, 16, true);
    // Kopya rengi, köşe rengiyle çarpılır.
    if (tonlu) ag.thinInstanceSetBuffer("color", tonlar, 4, true);
    ag.thinInstanceRefreshBoundingInfo();
    ag.alwaysSelectAsActiveMesh = true;
    if (MODELLER[kimlik].golge) golgeler.addShadowCaster(ag);
    aglar.push(ag);
  }
  return aglar;
}
