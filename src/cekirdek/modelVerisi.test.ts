import { describe, expect, it } from "vitest";
import type { GlbParcasi } from "./glb";
import { modelKur, type ModelVerisi, type RenkSorusu } from "./modelVerisi";

function parca(konumlar: number[], indisler: number[], ekler: Partial<GlbParcasi> = {}): GlbParcasi {
  return {
    malzeme: "sinama",
    renk: [1, 1, 1],
    dokulu: false,
    konumlar: new Float32Array(konumlar),
    uvler: null,
    indisler: new Uint32Array(indisler),
    ...ekler,
  };
}

const BEYAZ = (): [number, number, number] => [1, 1, 1];

/** Bir üçgenin köşe sırasından çıkan (b − a) × (c − a) yönü. */
function siraYonu(model: ModelVerisi, ucgen: number): [number, number, number] {
  const k = model.konumlar;
  const i = ucgen * 9;
  const u = [k[i + 3]! - k[i]!, k[i + 4]! - k[i + 1]!, k[i + 5]! - k[i + 2]!];
  const w = [k[i + 6]! - k[i]!, k[i + 7]! - k[i + 1]!, k[i + 8]! - k[i + 2]!];
  const n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
  const boy = Math.hypot(n[0]!, n[1]!, n[2]!);
  return [n[0]! / boy, n[1]! / boy, n[2]! / boy];
}

function normal(model: ModelVerisi, kose: number): number[] {
  return Array.from(model.normaller.slice(kose * 3, kose * 3 + 3));
}

describe("modelKur", () => {
  it("+z yönüne bakan yüzü aynaladıktan sonra da +z yönüne baktırır", () => {
    // Sağ elli eksende saat yönünün tersine: ön yüz +z.
    const model = modelKur([parca([0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 2])], 1, BEYAZ);
    expect(model.ucgenSayisi).toBe(1);
    for (let kose = 0; kose < 3; kose++) {
      const n = normal(model, kose);
      expect(n[0]).toBeCloseTo(0);
      expect(n[1]).toBeCloseTo(0);
      expect(n[2]).toBeCloseTo(1);
    }
    expect(siraYonu(model, 0)[2]).toBeCloseTo(1);
  });

  it("x eksenini aynalar: +x yönüne bakan yüz -x yönüne döner", () => {
    const model = modelKur([parca([0, 0, 0, 0, 1, 0, 0, 0, 1], [0, 1, 2])], 1, BEYAZ);
    expect(normal(model, 0)[0]).toBeCloseTo(-1);
    expect(siraYonu(model, 0)[0]).toBeCloseTo(-1);
  });

  it("köşe sırasıyla normali her üçgende aynı yöne baktırır", () => {
    // Dört yüzlü: her yüzü dışarı bakar.
    const koseler = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];
    const yuzler = [0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3];
    const model = modelKur([parca(koseler, yuzler)], 1, BEYAZ);
    expect(model.ucgenSayisi).toBe(4);
    for (let ucgen = 0; ucgen < 4; ucgen++) {
      const yon = siraYonu(model, ucgen);
      const n = normal(model, ucgen * 3);
      expect(yon[0]! * n[0]! + yon[1]! * n[1]! + yon[2]! * n[2]!).toBeCloseTo(1);
    }
  });

  it("modeli yere oturtur, ayağını ortalar ve ölçekler", () => {
    // Gövdesi (2, 3) çevresinde duran, tepesi bir yana taşan "ağaç".
    const govde = [1.9, 5, 2.9, 2.1, 5, 2.9, 2.0, 5, 3.1];
    const tepe = [2, 7, 3, 4, 7, 3, 2, 7, 5];
    const model = modelKur([parca([...govde, ...tepe], [0, 2, 1, 3, 5, 4])], 2, BEYAZ);

    expect(model.enAz[1]).toBeCloseTo(0);
    expect(model.enCok[1]).toBeCloseTo(4);
    // Gövdenin köşeleri konma noktasının çevresinde.
    const govdeX = [model.konumlar[0]!, model.konumlar[3]!, model.konumlar[6]!];
    const govdeZ = [model.konumlar[2]!, model.konumlar[5]!, model.konumlar[8]!];
    expect(Math.min(...govdeX)).toBeCloseTo(-0.2);
    expect(Math.max(...govdeX)).toBeCloseTo(0.2);
    expect(Math.min(...govdeZ)).toBeCloseTo(-0.2);
    expect(Math.max(...govdeZ)).toBeCloseTo(0.2);
    // Tepe aynalandığı için -x yönüne taşar.
    expect(model.enAz[0]).toBeCloseTo(-4);
    expect(model.enCok[2]).toBeCloseTo(4);
  });

  it("her üçgenin rengini ortasındaki doku koordinatı ve yüksekliğiyle sorar", () => {
    const sorular: RenkSorusu[] = [];
    const model = modelKur(
      [
        parca([0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 3, 0, 1, 3, 0, 0, 3, 1], [0, 2, 1, 3, 4, 5], {
          malzeme: "colormap",
          renk: [0.5, 0.5, 0.5],
          dokulu: true,
          uvler: new Float32Array([0, 0, 0.3, 0, 0, 0.3, 0.6, 0.9, 0.9, 0.9, 0.9, 0.6]),
        }),
      ],
      1,
      (soru) => {
        sorular.push(soru);
        return [0.1 * sorular.length, 0.5, 0.25];
      },
    );

    expect(sorular).toHaveLength(2);
    expect(sorular[0]!.malzeme).toBe("colormap");
    expect(sorular[0]!.dokulu).toBe(true);
    expect(sorular[0]!.malzemeRengi).toEqual([0.5, 0.5, 0.5]);
    expect(sorular[0]!.u).toBeCloseTo(0.1);
    expect(sorular[0]!.v).toBeCloseTo(0.1);
    expect(sorular[0]!.yOrani).toBeCloseTo(0);
    expect(sorular[1]!.u).toBeCloseTo(0.8);
    expect(sorular[1]!.v).toBeCloseTo(0.8);
    expect(sorular[1]!.yOrani).toBeCloseTo(1);

    // İlk üçgenin üç köşesi ilk renkte, ikincininki ikinci renkte.
    expect(model.renkler[0]).toBeCloseTo(0.1);
    expect(model.renkler[8]).toBeCloseTo(0.1);
    expect(model.renkler[12]).toBeCloseTo(0.2);
    expect(model.renkler[3]).toBe(1);
    expect(model.renkler).toHaveLength(24);
  });

  it("alanı olmayan üçgenleri atar", () => {
    const model = modelKur([parca([0, 0, 0, 1, 0, 0, 0, 1, 0, 2, 0, 0], [0, 1, 2, 0, 1, 3, 1, 1, 1])], 1, BEYAZ);
    expect(model.ucgenSayisi).toBe(1);
    expect(model.konumlar).toHaveLength(9);
    expect(model.normaller).toHaveLength(9);
  });

  it("çizilecek üçgen yoksa hata verir", () => {
    expect(() => modelKur([], 1, BEYAZ)).toThrow(/üçgen yok/);
    expect(() => modelKur([parca([0, 0, 0, 1, 0, 0, 2, 0, 0], [0, 1, 2])], 1, BEYAZ)).toThrow(/üçgen yok/);
  });
});
