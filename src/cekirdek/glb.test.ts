import { describe, expect, it } from "vitest";
import { glbCoz } from "./glb";

type SayiTuru = "f32" | "u8" | "u16" | "u32";

const BOYUT: Record<SayiTuru, number> = { f32: 4, u8: 1, u16: 2, u32: 4 };

/** Sayı dizilerini art arda, dörder baytlık sınırlara hizalayarak yazar. */
function ikiliYaz(bolumler: Array<[SayiTuru, number[]]>): { veri: Uint8Array; baslar: number[] } {
  const baslar: number[] = [];
  let boy = 0;
  for (const [tur, sayilar] of bolumler) {
    baslar.push(boy);
    boy += Math.ceil((sayilar.length * BOYUT[tur]) / 4) * 4;
  }
  const veri = new Uint8Array(boy);
  const bakis = new DataView(veri.buffer);
  bolumler.forEach(([tur, sayilar], sira) => {
    sayilar.forEach((sayi, i) => {
      const konum = baslar[sira]! + i * BOYUT[tur];
      if (tur === "f32") bakis.setFloat32(konum, sayi, true);
      else if (tur === "u32") bakis.setUint32(konum, sayi, true);
      else if (tur === "u16") bakis.setUint16(konum, sayi, true);
      else bakis.setUint8(konum, sayi);
    });
  });
  return { veri, baslar };
}

/** Yapı bilgisi ile ikili veriden bir GLB dosyası kurar. */
function glbYap(belge: object, ikili: Uint8Array, imza = 0x46546c67): ArrayBuffer {
  const doldur = (veri: Uint8Array, dolgu: number): Uint8Array => {
    const sonuc = new Uint8Array(Math.ceil(veri.length / 4) * 4).fill(dolgu);
    sonuc.set(veri);
    return sonuc;
  };
  const json = doldur(new TextEncoder().encode(JSON.stringify(belge)), 0x20);
  const veri = doldur(ikili, 0);
  const tampon = new ArrayBuffer(12 + 8 + json.length + 8 + veri.length);
  const bakis = new DataView(tampon);
  bakis.setUint32(0, imza, true);
  bakis.setUint32(4, 2, true);
  bakis.setUint32(8, tampon.byteLength, true);
  bakis.setUint32(12, json.length, true);
  bakis.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(tampon, 20, json.length).set(json);
  const ikiliBasi = 20 + json.length;
  bakis.setUint32(ikiliBasi, veri.length, true);
  bakis.setUint32(ikiliBasi + 4, 0x004e4942, true);
  new Uint8Array(tampon, ikiliBasi + 8, veri.length).set(veri);
  return tampon;
}

const UCGEN = [0, 0, 0, 1, 0, 0, 0, 1, 0];

/** Tek üçgenli, tek düğümlü dosya; `ekler` ile yapı bilgisinin parçaları değiştirilebilir. */
function ucgenDosyasi(ekler: Record<string, unknown> = {}): ArrayBuffer {
  const { veri, baslar } = ikiliYaz([
    ["f32", UCGEN],
    ["u32", [0, 1, 2]],
  ]);
  const belge = {
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }],
    materials: [{ name: "yaprak", pbrMetallicRoughness: { baseColorFactor: [0.2, 0.4, 0.6, 1] } }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: "VEC3" },
      { bufferView: 1, componentType: 5125, count: 3, type: "SCALAR" },
    ],
    bufferViews: [
      { buffer: 0, byteOffset: baslar[0], byteLength: 36 },
      { buffer: 0, byteOffset: baslar[1], byteLength: 12 },
    ],
    buffers: [{ byteLength: veri.length }],
    ...ekler,
  };
  return glbYap(belge, veri);
}

function yakin(gercek: ArrayLike<number>, beklenen: number[]): void {
  expect(gercek.length).toBe(beklenen.length);
  beklenen.forEach((sayi, i) => expect(gercek[i]).toBeCloseTo(sayi, 5));
}

describe("glbCoz", () => {
  it("tek üçgeni malzemesiyle okur", () => {
    const parcalar = glbCoz(ucgenDosyasi());
    expect(parcalar).toHaveLength(1);
    const parca = parcalar[0]!;
    expect(parca.malzeme).toBe("yaprak");
    yakin(parca.renk, [0.2, 0.4, 0.6]);
    expect(parca.dokulu).toBe(false);
    expect(parca.uvler).toBeNull();
    yakin(parca.konumlar, UCGEN);
    expect(Array.from(parca.indisler)).toEqual([0, 1, 2]);
  });

  it("düğümlerin konum, dönüş ve ölçeğini köşelere işler", () => {
    const yarim = Math.SQRT1_2;
    const parcalar = glbCoz(
      ucgenDosyasi({
        scenes: [{ nodes: [0] }],
        nodes: [
          { children: [1], translation: [10, 0, 0] },
          // Dikey eksende çeyrek tur: +x yönü -z yönüne döner.
          { mesh: 0, rotation: [0, yarim, 0, yarim], scale: [2, 2, 2] },
        ],
      }),
    );
    yakin(parcalar[0]!.konumlar, [10, 0, 0, 10, 0, -2, 10, 2, 0]);
  });

  it("matris olarak verilmiş dönüşümü uygular", () => {
    const parcalar = glbCoz(
      ucgenDosyasi({ nodes: [{ mesh: 0, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 5, 6, 7, 1] }] }),
    );
    yakin(parcalar[0]!.konumlar, [5, 6, 7, 6, 6, 7, 5, 7, 7]);
  });

  it("aynı ağı kullanan her düğüm için ayrı parça verir", () => {
    const parcalar = glbCoz(
      ucgenDosyasi({
        scenes: [{ nodes: [0, 1] }],
        nodes: [{ mesh: 0 }, { mesh: 0, translation: [0, 3, 0] }],
      }),
    );
    expect(parcalar).toHaveLength(2);
    yakin(parcalar[1]!.konumlar, [0, 3, 0, 1, 3, 0, 0, 4, 0]);
  });

  it("sahne tanımlı değilse kök düğümleri kendi bulur", () => {
    const parcalar = glbCoz(
      ucgenDosyasi({ scene: undefined, scenes: undefined, nodes: [{ mesh: 0 }, { children: [0], translation: [1, 0, 0] }] }),
    );
    expect(parcalar).toHaveLength(1);
    yakin(parcalar[0]!.konumlar, [1, 0, 0, 2, 0, 0, 1, 1, 0]);
  });

  it("iç içe yazılmış köşe verisini, kısa köşe sıralarını ve doku koordinatlarını okur", () => {
    // Her köşe: konum (3) + normal (3); köşeler arası adım 24 bayt.
    const { veri, baslar } = ikiliYaz([
      ["f32", [0, 0, 0, 9, 9, 9, 1, 0, 0, 9, 9, 9, 0, 1, 0, 9, 9, 9]],
      ["f32", [0.2, 0.4, 0.6, 0.8, 1, 0]],
      ["u8", [2, 1, 0]],
    ]);
    const tampon = glbYap(
      {
        scenes: [{ nodes: [0] }],
        nodes: [{ mesh: 0 }],
        meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, indices: 2, material: 0 }] }],
        materials: [
          {
            name: "colormap",
            pbrMetallicRoughness: {
              baseColorTexture: { index: 0, extensions: { KHR_texture_transform: { offset: [0.5, 0], scale: [0.5, 1] } } },
            },
          },
        ],
        accessors: [
          { bufferView: 0, componentType: 5126, count: 3, type: "VEC3" },
          { bufferView: 1, componentType: 5126, count: 3, type: "VEC2" },
          { bufferView: 2, componentType: 5121, count: 3, type: "SCALAR" },
        ],
        bufferViews: [
          { buffer: 0, byteOffset: baslar[0], byteLength: 72, byteStride: 24 },
          { buffer: 0, byteOffset: baslar[1], byteLength: 24 },
          { buffer: 0, byteOffset: baslar[2], byteLength: 3 },
        ],
        buffers: [{ byteLength: veri.length }],
        extensionsRequired: ["KHR_texture_transform"],
      },
      veri,
    );
    const parca = glbCoz(tampon)[0]!;
    expect(parca.dokulu).toBe(true);
    yakin(parca.renk, [1, 1, 1]);
    yakin(parca.konumlar, UCGEN);
    yakin(parca.uvler!, [0.6, 0.4, 0.8, 0.8, 1, 0]);
    expect(Array.from(parca.indisler)).toEqual([2, 1, 0]);
  });

  it("köşe sırası verilmemişse köşeleri sırayla kullanır", () => {
    const parca = glbCoz(ucgenDosyasi({ meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }] }))[0]!;
    expect(Array.from(parca.indisler)).toEqual([0, 1, 2]);
    expect(parca.malzeme).toBe("");
    yakin(parca.renk, [1, 1, 1]);
  });

  it("GLB olmayan dosyayı reddeder", () => {
    expect(() => glbCoz(new ArrayBuffer(8))).toThrow(/GLB biçiminde değil/);
    expect(() => glbCoz(glbYap({}, new Uint8Array(4), 0x12345678))).toThrow(/GLB biçiminde değil/);
  });

  it("desteklemediği özellikleri sessizce geçmez", () => {
    expect(() => glbCoz(ucgenDosyasi({ extensionsRequired: ["KHR_draco_mesh_compression"] }))).toThrow(/desteklenmiyor/);
    expect(() =>
      glbCoz(ucgenDosyasi({ meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, mode: 1 }] }] })),
    ).toThrow(/üçgen listeleri/);
    expect(() => glbCoz(ucgenDosyasi({ buffers: [{ uri: "dis.bin", byteLength: 48 }] }))).toThrow(/gömülü veri/);
  });

  it("verinin dışını gösteren erişimi reddeder", () => {
    const tasan = [
      { bufferView: 0, componentType: 5126, count: 300, type: "VEC3" },
      { bufferView: 1, componentType: 5125, count: 3, type: "SCALAR" },
    ];
    expect(() => glbCoz(ucgenDosyasi({ accessors: tasan }))).toThrow(/dışına taşıyor/);
  });

  it("olmayan köşeyi gösteren sırayı reddeder", () => {
    const { veri, baslar } = ikiliYaz([
      ["f32", UCGEN],
      ["u32", [0, 1, 7]],
    ]);
    const tampon = glbYap(
      {
        scenes: [{ nodes: [0] }],
        nodes: [{ mesh: 0 }],
        meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
        accessors: [
          { bufferView: 0, componentType: 5126, count: 3, type: "VEC3" },
          { bufferView: 1, componentType: 5125, count: 3, type: "SCALAR" },
        ],
        bufferViews: [
          { buffer: 0, byteOffset: baslar[0], byteLength: 36 },
          { buffer: 0, byteOffset: baslar[1], byteLength: 12 },
        ],
        buffers: [{ byteLength: veri.length }],
      },
      veri,
    );
    expect(() => glbCoz(tampon)).toThrow(/olmayan bir köşeyi/);
  });

  it("kendine bağlanan düğümlerde sonsuza dek dönmez", () => {
    expect(() => glbCoz(ucgenDosyasi({ nodes: [{ mesh: 0, children: [0] }] }))).toThrow(/çok derin/);
  });
});
