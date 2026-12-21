import {
  MeshBuilder,
  TransformNode,
  type AbstractMesh,
  type Mesh,
  type Scene,
  type ShadowGenerator,
} from "@babylonjs/core";
import { birlestir, boya } from "../cekirdek/ag";
import { duzRenk, isiyanRenk, kenarIsigi } from "../cekirdek/malzeme";
import { kistir, yumusatma } from "../cekirdek/matematik";
import type { EklemAdi, Parca, YarenGorunumu, YarenTuru } from "../veri/yarenler";

/** Vuruş hamlesinin süresi (saniye). */
const HAMLE_SURESI = 0.28;
/** Darbe sarsılmasının süresi (saniye). */
const SARSINTI_SURESI = 0.22;

const EKLEM_ADLARI: ReadonlyArray<EklemAdi> = [
  "govde",
  "bas",
  "kuyruk",
  "onSol",
  "onSag",
  "arkaSol",
  "arkaSag",
  "kanatSol",
  "kanatSag",
  "ozel",
];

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

/** Bir türün, eklemlerine göre birleştirilmiş ağları. Kendileri çizilmez; yarenler bunların kopyasını kullanır. */
interface Sablon {
  eklem: EklemAdi;
  ag: Mesh;
}

const sablonlar = new WeakMap<Scene, Map<string, Sablon[]>>();

/** Türün şablon ağlarını kurar; aynı tür ikinci kez istenirse hazır olanı verir. */
function sablonAl(sahne: Scene, tur: YarenTuru): Sablon[] {
  let sahneninkiler = sablonlar.get(sahne);
  if (!sahneninkiler) {
    sahneninkiler = new Map();
    sablonlar.set(sahne, sahneninkiler);
  }
  const hazir = sahneninkiler.get(tur.kimlik);
  if (hazir) return hazir;

  const gorunum = tur.gorunum;
  const renk = (ad: string): readonly [number, number, number] => {
    const bulunan = gorunum.renkler[ad];
    if (!bulunan) throw new Error(`${tur.ad} görünümünde "${ad}" adlı renk yok`);
    return bulunan;
  };
  const govdeMalzemesi = kenarIsigi(duzRenk(sahne, "yarenMalzemesi", 1, 1, 1), 0.24);
  const sablon: Sablon[] = [];
  const ekle = (eklem: EklemAdi, ag: Mesh): void => {
    ag.isVisible = false;
    ag.isPickable = false;
    sablon.push({ eklem, ag });
  };
  for (const ad of EKLEM_ADLARI) {
    if (!gorunum.eklemler[ad]) continue;
    const parcalar = gorunum.parcalar.filter((parca) => (parca.eklem ?? "govde") === ad);

    // Işımayan parçalar köşe rengiyle boyanıp tek ağda birleşir.
    const boyali = parcalar
      .filter((parca) => !parca.isiyan)
      .map((parca, i) => boya(parcaAgi(sahne, `${ad}${i}`, parca), renk(parca.renk)));
    // Koyu gözlerin üst köşesine küçük bir ışık konur; bakışa canlılık verir.
    parcalar
      .filter((parca) => !parca.isiyan && parca.renk === "goz" && parca.sekil === "kure" && parca.konum[0] !== 0)
      .forEach((goz, i) => {
        const isik: Parca = {
          sekil: "kure",
          boyut: [goz.boyut[0] * 0.38, goz.boyut[1] * 0.34, goz.boyut[2] * 0.6],
          konum: [goz.konum[0] + goz.boyut[0] * 0.12, goz.konum[1] + goz.boyut[1] * 0.2, goz.konum[2] + goz.boyut[2] * 0.42],
          renk: goz.renk,
        };
        boyali.push(boya(parcaAgi(sahne, `${ad}GozIsigi${i}`, isik), [1, 1, 1]));
      });
    if (boyali.length > 0) {
      const ag = birlestir(`yaren-${tur.kimlik}-${ad}-ag`, boyali, govdeMalzemesi);
      ag.receiveShadows = true;
      ekle(ad, ag);
    }

    // Işıyan parçalar kendi malzemeleriyle ayrı kalır.
    parcalar
      .filter((parca) => parca.isiyan)
      .forEach((parca, i) => {
        const r = renk(parca.renk);
        const ag = parcaAgi(sahne, `yaren-${tur.kimlik}-${ad}-isik${i}`, parca);
        ag.convertToFlatShadedMesh();
        // Konumu, dönüşü ve ölçeği köşelere işlenir ki kopyaları ekleme doğrudan bağlanabilsin.
        ag.bakeCurrentTransformIntoVertices();
        ag.material = isiyanRenk(sahne, `yaren-${tur.kimlik}-${parca.renk}`, r[0], r[1], r[2]);
        ekle(ad, ag);
      });
  }
  sahneninkiler.set(tur.kimlik, sablon);
  return sablon;
}

/**
 * Bir yaren türünün veriden kurulan modeli ve canlandırması. Her eklemin
 * parçaları tek ağda birleştirilir ve türün bütün yarenleri bu ağların
 * kopyasını kullanır; böylece kalabalık bir sürü de birkaç çizimde çizilir.
 */
export class YarenModeli {
  /** Modelin kökü: ayakların bastığı nokta. */
  readonly kok: TransformNode;
  /** Başın gövdeye göre dönmesi istenen açı (radyan); bakılan yöne yumuşakça döner. */
  basBakisi = 0;
  /** Havada mı; uçarken kanatlar geniş ve düzenli çırpılır, bacaklar toplanır. */
  ucuyor = false;

  private readonly gorunum: YarenGorunumu;
  /** Yan yatma oranı: 0 ayakta, 1 bayılmış. `bayilt` ile değişir. */
  private yatma = 0;
  private yatmaHedefi = 0;
  /** Süren vuruş hamlesinden kalan süre (saniye). */
  private hamle = 0;
  /** Süren sarsılmadan kalan süre (saniye). */
  private sarsinti = 0;
  /** Son darbenin şiddeti: 1 temel vuruş, 2 ve üstü güçlü darbe. */
  private sarsintiSiddeti = 1;
  /** Süren güç toplamadan kalan ve toplamanın bütün süresi (saniye). */
  private toplama = 0;
  private toplamaSuresi = 1;

  private readonly eklemler: Partial<Record<EklemAdi, TransformNode>> = {};
  private readonly aglar: AbstractMesh[] = [];
  private faz = 0;
  private zaman: number;

  /**
   * @param zamanKaymasi Nefes ve kuyruk hareketinin başlangıç anı; sürüdekiler aynı anda kıpırdamasın diye.
   */
  constructor(sahne: Scene, tur: YarenTuru, golgeler?: ShadowGenerator, zamanKaymasi = 0) {
    this.gorunum = tur.gorunum;
    // Yan yana duran yarenler aynı anda nefes almasın.
    this.zaman = tur.ad.length * 1.7 + zamanKaymasi;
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

    for (const { eklem, ag } of sablonAl(sahne, tur)) {
      const kopya = ag.createInstance(ag.name);
      kopya.parent = this.eklemler[eklem] ?? govde;
      kopya.isPickable = false;
      this.aglar.push(kopya);
    }

    if (golgeler) for (const ag of this.aglar) golgeler.addShadowCaster(ag);
  }

  /** Vuruş hamlesini başlatır: gövde kısa bir an ileri atılır. */
  hamleYap(): void {
    this.hamle = HAMLE_SURESI;
  }

  /**
   * Darbe alınca kısa bir sarsılma oynatır.
   * @param siddet 1 temel vuruş; büyüdükçe yaren daha çok ezilir ve geriye yatar.
   */
  sarsil(siddet = 1): void {
    this.sarsinti = SARSINTI_SURESI;
    this.sarsintiSiddeti = siddet;
  }

  /** İmza gücünden önce güç toplar: verilen süre boyunca çömelip gerilir, titrer. */
  gucTopla(sure: number): void {
    this.toplama = sure;
    this.toplamaSuresi = sure;
  }

  /** Süren güç toplamayı keser. */
  toplamayiKes(): void {
    this.toplama = 0;
  }

  /** Yareni yan yatırır (bayılma) ya da ayağa kaldırır. */
  bayilt(baygin: boolean): void {
    this.yatmaHedefi = baygin ? 1 : 0;
  }

  /** Modeli gösterir ya da gizler; gizliyken çizilmez ve gölge düşürmez. */
  goster(gorunur: boolean): void {
    if (this.kok.isEnabled() !== gorunur) this.kok.setEnabled(gorunur);
  }

  /**
   * Modeli bir kare canlandırır.
   * @param hiz Yarenin o anki hızı (metre/saniye); 0 ise bekleme hareketleri oynar.
   */
  canlandir(dt: number, hiz: number): void {
    this.zaman += dt;
    const g = this.gorunum;
    const { govde, bas, kuyruk, onSol, onSag, arkaSol, arkaSag, kanatSol, kanatSag, ozel } = this.eklemler;
    this.yatma += (this.yatmaHedefi - this.yatma) * yumusatma(7, dt);
    this.hamle = Math.max(0, this.hamle - dt);
    this.sarsinti = Math.max(0, this.sarsinti - dt);
    this.toplama = Math.max(0, this.toplama - dt);
    // Güç toplarken gerilme 0'dan 1'e çıkar.
    const gerilme = this.toplama > 0 ? 1 - this.toplama / this.toplamaSuresi : 0;
    const havada = this.ucuyor && this.yatma < 0.5;
    const hareketli = hiz > 0.15 && this.yatma < 0.5 && !havada;

    if (hareketli) {
      this.faz += dt * hiz * g.adimSikligi;
    } else {
      // Dururken bacaklar en yakın dik duruşa döner.
      this.faz -= Math.sin(this.faz) * yumusatma(10, dt);
    }

    // Kanatlar: havada geniş ve düzenli çırpılır, yerde yarı kapalı durup arada kıpırdar.
    if (kanatSol && kanatSag) {
      const genlik = g.kanatGenligi ?? 0.5;
      const siklik = g.kanatSikligi ?? 9;
      const cirpma = havada
        ? Math.sin(this.zaman * siklik) * genlik + genlik * 0.15
        : -0.9 * (1 - this.yatma) + Math.sin(this.zaman * 2.3) * 0.05;
      kanatSag.rotation.z = cirpma;
      kanatSol.rotation.z = -cirpma;
    }

    // Çapraz bacaklar birlikte hareket eder; havada bacaklar geriye toplanır.
    const salinim = havada ? 0.5 : Math.sin(this.faz) * g.bacakGenligi * (hareketli ? 1 : 0.3);
    if (onSol) onSol.rotation.x = salinim;
    if (arkaSag) arkaSag.rotation.x = salinim;
    if (onSag) onSag.rotation.x = havada ? salinim : -salinim;
    if (arkaSol) arkaSol.rotation.x = havada ? salinim : -salinim;

    const nefes = Math.sin(this.zaman * 2.1);
    if (govde) {
      const taban = g.eklemler.govde[1];
      const kanatVurusu = havada ? Math.cos(this.zaman * (g.kanatSikligi ?? 9)) * g.ziplama * 1.6 : 0;
      const ayakta = taban + kanatVurusu + (hareketli ? Math.abs(Math.cos(this.faz)) * g.ziplama : nefes * 0.008);
      // Bayılınca yan yatar; gövdesi yere iner.
      govde.position.y = ayakta + (g.yaricap * 0.8 - ayakta) * this.yatma;
      govde.rotation.z = this.yatma * 1.45;
      // Vuruş hamlesi: ileri atılıp geri çekilir.
      const atilma = Math.sin((1 - this.hamle / HAMLE_SURESI) * Math.PI) * (this.hamle > 0 ? 1 : 0);
      // Darbe alınca basılıp açılır, başı geriye savrulur.
      const darbe = Math.sin((this.sarsinti / SARSINTI_SURESI) * Math.PI);
      const siddet = Math.min(2.2, this.sarsintiSiddeti);
      // Güç toplarken geriye çekilip çömelir, gittikçe artan bir titremeyle gerilir.
      const titreme = gerilme > 0 ? Math.sin(this.zaman * 70) * 0.012 * gerilme : 0;
      govde.position.x = g.eklemler.govde[0] + titreme;
      govde.position.y -= gerilme * g.eklemler.govde[1] * 0.16 * (1 - this.yatma);
      govde.position.z = g.eklemler.govde[2] + atilma * g.yaricap * 1.25 - gerilme * g.yaricap * 0.45 - darbe * g.yaricap * 0.18 * siddet;
      govde.rotation.x = (hareketli ? Math.sin(this.faz * 2) * 0.03 : 0) + (havada ? Math.min(0.22, hiz * 0.03) : 0) + atilma * 0.26 - gerilme * 0.2 - darbe * 0.16 * siddet;
      const ezilme = darbe * 0.14 * Math.min(1.6, siddet) + gerilme * 0.1 - atilma * 0.06;
      govde.scaling.set(1 + ezilme, 1 - ezilme, 1 + ezilme);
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
