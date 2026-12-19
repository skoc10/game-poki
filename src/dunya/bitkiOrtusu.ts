import {
  Color3,
  Matrix,
  MeshBuilder,
  Quaternion,
  StandardMaterial,
  Vector3,
  VertexBuffer,
  type Mesh,
  type Scene,
  type ShadowGenerator,
} from "@babylonjs/core";
import { birlestir, boya } from "../cekirdek/ag";
import type { BitkiTuru, Yerlesim } from "./yerlesim";

type Renk = readonly [number, number, number];

function camOlustur(sahne: Scene, malzeme: StandardMaterial): Mesh {
  const govde = MeshBuilder.CreateCylinder(
    "camGovde",
    { height: 1.3, diameterTop: 0.28, diameterBottom: 0.44, tessellation: 6 },
    sahne,
  );
  govde.position.y = 0.65;
  boya(govde, [0.42, 0.29, 0.19]);

  const katlar: Array<{ y: number; yukseklik: number; cap: number; renk: Renk }> = [
    { y: 2.0, yukseklik: 2.0, cap: 2.4, renk: [0.15, 0.4, 0.27] },
    { y: 3.05, yukseklik: 1.8, cap: 1.9, renk: [0.18, 0.45, 0.29] },
    { y: 4.0, yukseklik: 1.5, cap: 1.3, renk: [0.22, 0.5, 0.31] },
  ];
  const parcalar = katlar.map((kat, i) => {
    const koni = MeshBuilder.CreateCylinder(
      `camKat${i}`,
      { height: kat.yukseklik, diameterTop: 0, diameterBottom: kat.cap, tessellation: 7 },
      sahne,
    );
    koni.position.y = kat.y;
    koni.rotation.y = i * 0.5;
    return boya(koni, kat.renk);
  });

  return birlestir("cam", [govde, ...parcalar], malzeme);
}

function meseOlustur(sahne: Scene, malzeme: StandardMaterial): Mesh {
  const govde = MeshBuilder.CreateCylinder(
    "meseGovde",
    { height: 1.8, diameterTop: 0.34, diameterBottom: 0.54, tessellation: 6 },
    sahne,
  );
  govde.position.y = 0.9;
  boya(govde, [0.45, 0.31, 0.2]);

  const kumeler: Array<{ konum: [number, number, number]; r: number; renk: Renk }> = [
    { konum: [0, 2.7, 0], r: 1.3, renk: [0.3, 0.58, 0.24] },
    { konum: [0.85, 2.3, 0.3], r: 0.95, renk: [0.27, 0.53, 0.23] },
    { konum: [-0.75, 2.4, -0.4], r: 0.9, renk: [0.33, 0.61, 0.25] },
    { konum: [0.1, 3.45, 0.2], r: 0.85, renk: [0.37, 0.65, 0.27] },
  ];
  const parcalar = kumeler.map((kume, i) => {
    const top = MeshBuilder.CreateIcoSphere(`meseKume${i}`, { radius: kume.r, subdivisions: 1, flat: false }, sahne);
    top.position.set(kume.konum[0], kume.konum[1], kume.konum[2]);
    top.scaling.y = 0.82;
    top.rotation.y = i * 1.3;
    return boya(top, kume.renk);
  });

  return birlestir("mese", [govde, ...parcalar], malzeme);
}

function kayaOlustur(sahne: Scene, malzeme: StandardMaterial): Mesh {
  const kaya = MeshBuilder.CreateIcoSphere("kayaHam", { radius: 0.9, subdivisions: 2, flat: false }, sahne);
  // Köşeleri içeri dışarı oynatarak düzgün küreyi kayaya çevir. Aynı
  // noktadaki köşeler aynı miktarda oynar, böylece yüzeyde yarık oluşmaz.
  const konumlar = kaya.getVerticesData(VertexBuffer.PositionKind);
  if (konumlar) {
    for (let i = 0; i < konumlar.length; i += 3) {
      const x = konumlar[i]!;
      const y = konumlar[i + 1]!;
      const z = konumlar[i + 2]!;
      const tohum = Math.sin(Math.round(x * 50) * 12.9898 + Math.round(y * 50) * 78.233 + Math.round(z * 50) * 37.719);
      const oran = 0.8 + (tohum * 43758.5453 - Math.floor(tohum * 43758.5453)) * 0.34;
      konumlar[i] = x * oran;
      konumlar[i + 1] = y * oran;
      konumlar[i + 2] = z * oran;
    }
    kaya.setVerticesData(VertexBuffer.PositionKind, konumlar);
  }
  kaya.position.y = 0.45;
  boya(kaya, [0.57, 0.56, 0.53]);
  return birlestir("kaya", [kaya], malzeme);
}

function caliOlustur(sahne: Scene, malzeme: StandardMaterial): Mesh {
  const buyuk = MeshBuilder.CreateIcoSphere("caliBuyuk", { radius: 0.62, subdivisions: 1, flat: false }, sahne);
  buyuk.position.y = 0.38;
  buyuk.scaling.y = 0.72;
  boya(buyuk, [0.23, 0.49, 0.25]);

  const kucuk = MeshBuilder.CreateIcoSphere("caliKucuk", { radius: 0.42, subdivisions: 1, flat: false }, sahne);
  kucuk.position.set(0.5, 0.28, 0.2);
  kucuk.scaling.y = 0.75;
  boya(kucuk, [0.27, 0.54, 0.26]);

  return birlestir("cali", [buyuk, kucuk], malzeme);
}

/** Bir ağı, verilen yerlerin her birinde bir kopya olacak biçimde çoğaltır. */
function cogalt(ag: Mesh, yerler: Yerlesim[], basiklik: (yer: Yerlesim) => number): void {
  if (yerler.length === 0) {
    ag.setEnabled(false);
    return;
  }
  const matrisler = new Float32Array(yerler.length * 16);
  const olcek = new Vector3();
  const donus = new Quaternion();
  const konum = new Vector3();
  const matris = new Matrix();
  yerler.forEach((yer, i) => {
    olcek.set(yer.olcek, yer.olcek * basiklik(yer), yer.olcek);
    Quaternion.RotationYawPitchRollToRef(yer.donus, 0, 0, donus);
    konum.set(yer.x, yer.y, yer.z);
    Matrix.ComposeToRef(olcek, donus, konum, matris);
    matris.copyToArray(matrisler, i * 16);
  });
  ag.thinInstanceSetBuffer("matrix", matrisler, 16, true);
  ag.thinInstanceRefreshBoundingInfo();
  ag.alwaysSelectAsActiveMesh = true;
}

/** Ağaçları, kayaları ve çalıları sahneye yerleştirir. */
export function bitkiOrtusuOlustur(sahne: Scene, yerlesimler: Yerlesim[], golgeler: ShadowGenerator): void {
  const malzeme = new StandardMaterial("bitkiMalzemesi", sahne);
  malzeme.specularColor = Color3.Black();

  const aglar: Record<BitkiTuru, Mesh> = {
    cam: camOlustur(sahne, malzeme),
    mese: meseOlustur(sahne, malzeme),
    kaya: kayaOlustur(sahne, malzeme),
    cali: caliOlustur(sahne, malzeme),
  };

  for (const tur of Object.keys(aglar) as BitkiTuru[]) {
    const ag = aglar[tur];
    const yerler = yerlesimler.filter((yer) => yer.tur === tur);
    // Kayalar aynı görünmesin diye her birinin basıklığı dönüşünden türetilir.
    cogalt(ag, yerler, (yer) => (tur === "kaya" ? 0.6 + ((yer.donus * 3.7) % 1) * 0.4 : 1));
    ag.receiveShadows = true;
    golgeler.addShadowCaster(ag);
  }
}
