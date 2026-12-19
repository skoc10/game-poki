import { MeshBuilder, TransformNode, type Mesh, type Scene, type ShadowGenerator } from "@babylonjs/core";
import { birlestir, boya } from "../cekirdek/ag";
import { duzRenk, isiyanRenk } from "../cekirdek/malzeme";
import { kistir, yumusatma } from "../cekirdek/matematik";
import type { EklemAdi, Parca, YarenGorunumu, YarenTuru } from "../veri/yarenler";

const EKLEM_ADLARI: ReadonlyArray<EklemAdi> = ["govde", "bas", "kuyruk", "onSol", "onSag", "arkaSol", "arkaSag", "ozel"];

/** Parçanın birim boyutlu ham ağını oluşturur; boyut, konum ve dönüş sonradan verilir. */
function hamAg(sahne: Scene, ad: string, parca: Parca): Mesh {
  switch (parca.sekil) {
    case "kure":
      return MeshBuilder.CreateIcoSphere(ad, { radius: 0.5, subdivisions: 2, flat: false }, sahne);
    case "kutu":
      return MeshBuilder.CreateBox(ad, { size: 1 }, sahne);
    case "silindir":
      return MeshBuilder.CreateCylinder(ad, { height: 1, diameter: 1, tessellation: parca.kenar ?? 8 }, sahne);
    case "koni":
      return MeshBuilder.CreateCylinder(
        ad,
        { height: 1, diameterBottom: 1, diameterTop: 0, tessellation: parca.kenar ?? 6 },
        sahne,
      );
  }
}

function parcaAgi(sahne: Scene, ad: string, parca: Parca): Mesh {
  const ag = hamAg(sahne, ad, parca);
  ag.scaling.set(parca.boyut[0], parca.boyut[1], parca.boyut[2]);
  ag.position.set(parca.konum[0], parca.konum[1], parca.konum[2]);
  if (parca.donus) ag.rotation.set(parca.donus[0], parca.donus[1], parca.donus[2]);
  return ag;
}

/**
 * Bir yaren türünün veriden kurulan modeli ve canlandırması. Her eklemin
 * parçaları tek ağda birleştirilir; böylece bir yaren on kadar ağdan oluşur.
 */
export class YarenModeli {
  /** Modelin kökü: ayakların bastığı nokta. */
  readonly kok: TransformNode;
  /** Başın gövdeye göre dönmesi istenen açı (radyan); bakılan yöne yumuşakça döner. */
  basBakisi = 0;

  private readonly gorunum: YarenGorunumu;
  private readonly eklemler: Partial<Record<EklemAdi, TransformNode>> = {};
  private readonly aglar: Mesh[] = [];
  private faz = 0;
  private zaman: number;

  constructor(sahne: Scene, tur: YarenTuru, golgeler?: ShadowGenerator) {
    this.gorunum = tur.gorunum;
    // Yan yana duran yarenler aynı anda nefes almasın.
    this.zaman = tur.ad.length * 1.7;
    this.kok = new TransformNode(`yaren-${tur.kimlik}`, sahne);

    // Eklem ağacı: gövde köke, "ozel" istenen ekleme, diğerleri gövdeye bağlanır.
    for (const ad of EKLEM_ADLARI) {
      const konum = this.gorunum.eklemler[ad];
      if (!konum) continue;
      const eklem = new TransformNode(`yaren-${tur.kimlik}-${ad}`, sahne);
      eklem.position.set(konum[0], konum[1], konum[2]);
      this.eklemler[ad] = eklem;
    }
    const govde = this.eklemler.govde!;
    govde.parent = this.kok;
    for (const ad of EKLEM_ADLARI) {
      const eklem = this.eklemler[ad];
      if (!eklem || ad === "govde") continue;
      const ebeveyn = ad === "ozel" ? (this.gorunum.ozel?.ebeveyn ?? "govde") : "govde";
      eklem.parent = this.eklemler[ebeveyn] ?? govde;
    }
    // "ozel" eklemi başka bir ekleme bağlıysa konumu da ona göre olmalı.
    const ozel = this.eklemler.ozel;
    const ozelEbeveyni = this.gorunum.ozel?.ebeveyn;
    if (ozel && ozelEbeveyni && ozelEbeveyni !== "govde") {
      const ebeveynKonumu = this.gorunum.eklemler[ozelEbeveyni];
      if (ebeveynKonumu) {
        ozel.position.x -= ebeveynKonumu[0];
        ozel.position.y -= ebeveynKonumu[1];
        ozel.position.z -= ebeveynKonumu[2];
      }
    }

    const govdeMalzemesi = duzRenk(sahne, "yarenMalzemesi", 1, 1, 1);
    for (const ad of EKLEM_ADLARI) {
      const eklem = this.eklemler[ad];
      if (!eklem) continue;
      const parcalar = this.gorunum.parcalar.filter((parca) => (parca.eklem ?? "govde") === ad);

      // Işımayan parçalar köşe rengiyle boyanıp tek ağda birleşir.
      const boyali = parcalar
        .filter((parca) => !parca.isiyan)
        .map((parca, i) => boya(parcaAgi(sahne, `${ad}${i}`, parca), this.renk(parca.renk)));
      if (boyali.length > 0) {
        const ag = birlestir(`yaren-${tur.kimlik}-${ad}-ag`, boyali, govdeMalzemesi);
        ag.parent = eklem;
        ag.receiveShadows = true;
        this.aglar.push(ag);
      }

      // Işıyan parçalar kendi malzemeleriyle ayrı kalır.
      parcalar
        .filter((parca) => parca.isiyan)
        .forEach((parca, i) => {
          const renk = this.renk(parca.renk);
          const ag = parcaAgi(sahne, `yaren-${tur.kimlik}-${ad}-isik${i}`, parca);
          ag.convertToFlatShadedMesh();
          ag.material = isiyanRenk(sahne, `yaren-${tur.kimlik}-${parca.renk}`, renk[0], renk[1], renk[2]);
          ag.parent = eklem;
          ag.isPickable = false;
          this.aglar.push(ag);
        });
    }

    if (golgeler) for (const ag of this.aglar) golgeler.addShadowCaster(ag);
  }

  private renk(ad: string): readonly [number, number, number] {
    const renk = this.gorunum.renkler[ad];
    if (!renk) throw new Error(`Yaren görünümünde "${ad}" adlı renk yok`);
    return renk;
  }

  /**
   * Modeli bir kare canlandırır.
   * @param hiz Yarenin o anki hızı (metre/saniye); 0 ise bekleme hareketleri oynar.
   */
  canlandir(dt: number, hiz: number): void {
    this.zaman += dt;
    const g = this.gorunum;
    const { govde, bas, kuyruk, onSol, onSag, arkaSol, arkaSag, ozel } = this.eklemler;
    const hareketli = hiz > 0.15;

    if (hareketli) {
      this.faz += dt * hiz * g.adimSikligi;
    } else {
      // Dururken bacaklar en yakın dik duruşa döner.
      this.faz -= Math.sin(this.faz) * yumusatma(10, dt);
    }

    // Çapraz bacaklar birlikte hareket eder.
    const salinim = Math.sin(this.faz) * g.bacakGenligi * (hareketli ? 1 : 0.3);
    if (onSol) onSol.rotation.x = salinim;
    if (arkaSag) arkaSag.rotation.x = salinim;
    if (onSag) onSag.rotation.x = -salinim;
    if (arkaSol) arkaSol.rotation.x = -salinim;

    const nefes = Math.sin(this.zaman * 2.1);
    if (govde) {
      const taban = g.eklemler.govde[1];
      govde.position.y = taban + (hareketli ? Math.abs(Math.cos(this.faz)) * g.ziplama : nefes * 0.008);
      govde.rotation.x = hareketli ? Math.sin(this.faz * 2) * 0.03 : 0;
    }
    if (bas) {
      bas.rotation.x = hareketli ? Math.sin(this.faz * 2 + 0.6) * 0.05 : nefes * 0.025;
      bas.rotation.y += (kistir(this.basBakisi, -1, 1) - bas.rotation.y) * yumusatma(6, dt);
    }
    if (kuyruk) {
      kuyruk.rotation.y = Math.sin(this.zaman * (hareketli ? 9 : 3.2)) * (hareketli ? 0.3 : 0.2);
    }
    if (ozel && g.ozel) {
      if (g.ozel.hareket === "don") {
        ozel.rotation[g.ozel.eksen] += dt * (1.4 + hiz * 3.5);
      } else {
        ozel.scaling.setAll(1 + Math.sin(this.zaman * 2.4) * 0.05);
      }
    }
  }

  /** Modeli sahneden kaldırır. */
  kaldir(): void {
    this.kok.dispose(false, false);
  }
}
