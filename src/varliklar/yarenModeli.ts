import {
  Color4,
  MeshBuilder,
  TransformNode,
  Vector3,
  VertexBuffer,
  type AbstractMesh,
  type Mesh,
  type Scene,
  type ShadowGenerator,
} from "@babylonjs/core";
import { birlestir, boya } from "../cekirdek/ag";
import { duzRenk, isiyanRenk, kenarIsigi } from "../cekirdek/malzeme";
import { kistir, yumusatma } from "../cekirdek/matematik";
import { akis } from "../cekirdek/zamanAkisi";
import type { EklemAdi, Parca, YarenGorunumu, YarenTuru } from "../veri/yarenler";
import { binekYeri } from "../kurallar/binek";
import { DURUS, HAMLELER, hamlePozu, hamleSuresi, type HamleTuru, type Poz } from "./hamleler";

/** Darbe sarsılmasının süresi (saniye); ağır darbede uzar. */
const SARSINTI_SURESI = 0.34;
/** Bayılırken dizlerinin çözülüp yana devrilme süresi (saniye). */
const DUSME_SURESI = 0.95;
/** Darbe parlamasının sönme süresi (saniye). */
const PARLAMA_SURESI = 0.16;

type Renk = readonly [number, number, number];

/**
 * Bayılma eğrisi: önce sendeler, sonra hızlanarak devrilir, yere çarpınca
 * hafifçe seker. 0 ayakta, 1 yerde.
 */
export function dusmeEgrisi(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.38) return Math.sin((t / 0.38) * Math.PI * 2) * 0.07 * (t / 0.38);
  if (t < 0.76) return Math.pow((t - 0.38) / 0.38, 2.2);
  return 1 - Math.sin(((t - 0.76) / 0.24) * Math.PI) * 0.07;
}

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
      // Her kopyanın kendi renk çarpanı vardır: darbe parlaması ve element izi.
      ag.registerInstancedBuffer(VertexBuffer.ColorInstanceKind, 4);
      ag.instancedBuffers[VertexBuffer.ColorInstanceKind] = new Color4(1, 1, 1, 1);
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
  /** Dövüşte mi; dövüşen yaren alçalır, tetikte sallanır. */
  dovuste = false;
  /** Yorgunluk: 0 dinç, 1 bitkin. Canı azalan yaren çöker, nefesi derinleşir. */
  yorgunluk = 0;
  /** Binekken yana yatma ve burnunu kaldırma (radyan). */
  yalpa = 0;
  burun = 0;
  /** Üstünde eğitmen mi var; kanatları inip kalkarken gövde az oynar. */
  binekli = false;

  /** Adını söylerken başını kaldırıp hece hece oynatmasının kalan süresi (saniye). */
  private seslenme = 0;
  /** Yan yatma oranı: 0 ayakta, 1 bayılmış. `bayilt` ile değişir. */
  private yatma = 0;
  private yatmaHedefi = 0;
  /** Süren devrilmenin geçen süresi; -1 ise devrilme yok. */
  private dusme = -1;
  private dusmeYani = 1;
  /** Süren hamle: türü, geçen süresi, bütün süresi ve hangi yana döndüğü. */
  private hamle: { tur: HamleTuru; gecen: number; sure: number; yan: number; atilma: number } | null = null;
  private readonly poz: Poz = { ...DURUS };
  /** Süren sarsılmadan kalan ve bütün süresi (saniye). */
  private sarsinti = 0;
  private sarsintiSuresi = SARSINTI_SURESI;
  /** Son darbenin şiddeti: 1 temel vuruş, 2 ve üstü güçlü darbe. */
  private sarsintiSiddeti = 1;
  /** Darbenin, yarenin kendi eksenlerine göre geldiği yön. */
  private darbeX = 0;
  private darbeZ = -1;
  /** Sersemlikten kalan süre; başı döner, sallanır. */
  private sersemlik = 0;
  /** Süren güç toplamadan kalan ve toplamanın bütün süresi (saniye). */
  private toplama = 0;
  private toplamaSuresi = 1;
  private toplamaRengi: Renk = [1, 1, 1];
  /** Darbe parlaması ve ardından kalan element izi. */
  private parlamaKalan = 0;
  private izRengi: Renk = [1, 1, 1];
  private izKalan = 0;
  private izSuresi = 1;
  private renkTemiz = true;
  private readonly boyali: AbstractMesh[] = [];
  private readonly renk = new Color4(1, 1, 1, 1);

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
      if (ag.instancedBuffers?.[VertexBuffer.ColorInstanceKind]) {
        kopya.instancedBuffers[VertexBuffer.ColorInstanceKind] = this.renk;
        this.boyali.push(kopya);
      }
    }

    if (golgeler) for (const ag of this.aglar) golgeler.addShadowCaster(ag);
  }

  /** Adını söylüyor: verilen süre boyunca başını kaldırıp hece hece oynatır. */
  seslen(sure: number): void {
    this.seslenme = Math.max(this.seslenme, sure);
  }

  /**
   * Bir dövüş hamlesi başlatır.
   * @param boy Yarenin o anki boyu (metre); iriler ağır savrulur.
   * @param yan Hangi yandan vurduğu: 1 sağ, -1 sol.
   * @param erisim Öne en çok ne kadar atılacağı (ölçeksiz metre); verilmezse pozdaki kadar.
   * @returns Darbenin ineceği ve hamlenin biteceği ana kalan süre (saniye).
   */
  hamleYap(tur: HamleTuru, boy: number, yan = 1, erisim = Infinity): { darbe: number; sure: number } {
    const sure = hamleSuresi(tur, boy);
    const enUzak = hamlePozu(tur, HAMLELER[tur].darbe).ileri * this.gorunum.yaricap;
    this.hamle = { tur, gecen: 0, sure, yan, atilma: enUzak > 0 ? Math.min(1, erisim / enUzak) : 1 };
    this.toplama = 0;
    return { darbe: sure * HAMLELER[tur].darbe, sure };
  }

  /** Süren hamleyi yarıda bırakır: darbe yiyen yarenin vuruşu dağılır. */
  hamleyiKes(): void {
    this.hamle = null;
  }

  /**
   * Darbe alınca sarsılır; gövde darbenin geldiği yönün tersine yatar.
   * @param siddet 1 temel vuruş; büyüdükçe yaren daha çok ezilir ve geriye yatar.
   * @param yonX Darbenin dünya eksenindeki yönü (vurandan hedefe).
   */
  sarsil(siddet = 1, yonX = 0, yonZ = 0): void {
    this.sarsintiSuresi = SARSINTI_SURESI * kistir(0.8 + siddet * 0.25, 1, 1.7);
    this.sarsinti = this.sarsintiSuresi;
    this.sarsintiSiddeti = siddet;
    if (yonX === 0 && yonZ === 0) return;
    // Dünya yönü, yarenin kendi eksenlerine çevrilir.
    const yon = this.kok.rotation.y;
    this.darbeX = yonX * Math.cos(yon) - yonZ * Math.sin(yon);
    this.darbeZ = yonX * Math.sin(yon) + yonZ * Math.cos(yon);
  }

  /** Verilen süre boyunca sersem kalır: başı döner, ayakta sallanır. */
  sersemlet(sure: number): void {
    this.sersemlik = sure;
  }

  /**
   * Darbe anında bembeyaz parlar; ardından gövdesinde elementin rengi kalır.
   * @param iz Kalan renk çarpanı; verilmezse yalnızca parlar.
   */
  parla(iz?: Renk, sure = 1): void {
    this.parlamaKalan = PARLAMA_SURESI;
    if (iz) {
      this.izRengi = iz;
      this.izKalan = sure;
      this.izSuresi = sure;
    }
  }

  /** İmza gücünden önce güç toplar: verilen süre boyunca çömelip gerilir, titrer, elementinin renginde parlar. */
  gucTopla(sure: number, renk: Renk = [1, 1, 1]): void {
    this.toplama = sure;
    this.toplamaSuresi = sure;
    this.toplamaRengi = renk;
  }

  /** Süren güç toplamayı keser. */
  toplamayiKes(): void {
    this.toplama = 0;
  }

  /** Yareni yan yatırır (bayılma) ya da ayağa kaldırır. */
  bayilt(baygin: boolean): void {
    if (baygin && this.yatmaHedefi === 0) {
      this.dusme = 0;
      // Darbenin savurduğu yana devrilir.
      this.dusmeYani = this.darbeX > 0 ? -1 : 1;
    }
    if (!baygin) this.dusme = -1;
    this.yatmaHedefi = baygin ? 1 : 0;
    this.hamle = null;
    this.sersemlik = 0;
  }

  /** Eğitmenin oturduğu yer, dünya ekseninde. */
  oturmaYeri(sonuc: Vector3): Vector3 {
    const govde = this.eklemler.govde!;
    govde.computeWorldMatrix(true);
    const yer = binekYeri(this.gorunum);
    sonuc.set(yer[0], yer[1], yer[2]);
    return Vector3.TransformCoordinatesToRef(sonuc, govde.getWorldMatrix(), sonuc);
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
    if (this.dusme >= 0) {
      this.dusme += dt / DUSME_SURESI;
      this.yatma = dusmeEgrisi(this.dusme);
      if (this.dusme >= 1) this.dusme = -1;
    } else this.yatma += (this.yatmaHedefi - this.yatma) * yumusatma(7, dt);
    this.sarsinti = Math.max(0, this.sarsinti - dt);
    this.toplama = Math.max(0, this.toplama - dt);
    this.sersemlik = Math.max(0, this.sersemlik - dt);
    const p = this.poz;
    const hamle = this.hamle;
    if (hamle) {
      hamle.gecen += dt;
      hamlePozu(hamle.tur, hamle.gecen / hamle.sure, p);
      if (p.ileri > 0) p.ileri *= hamle.atilma;
      if (hamle.gecen >= hamle.sure) {
        this.hamle = null;
        Object.assign(p, DURUS);
      }
    } else Object.assign(p, DURUS);
    const yan = hamle?.yan ?? 1;

    // Güç toplarken gerilme 0'dan 1'e çıkar.
    const gerilme = this.toplama > 0 ? 1 - this.toplama / this.toplamaSuresi : 0;
    const ayaktaMi = this.yatmaHedefi === 0;
    const havada = this.ucuyor && ayaktaMi;
    const hareketli = hiz > 0.15 && ayaktaMi && !havada;
    // Dövüşte bekleyen yaren alçalıp tetikte sallanır.
    const tetik = this.dovuste && ayaktaMi && !hamle && !hareketli ? 1 : 0;
    const bitkin = ayaktaMi ? this.yorgunluk : 0;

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
      // Yerde kapalı duran kanatlar hamlede açılır.
      const acilma = Math.min(1, Math.abs(p.kanat));
      const hedef = cirpma * (1 - acilma * (havada ? 0.6 : 1)) + p.kanat + gerilme * 0.35;
      kanatSag.rotation.z = hedef;
      kanatSol.rotation.z = -hedef;
    }

    // Çapraz bacaklar birlikte hareket eder; havada bacaklar geriye toplanır.
    const salinim = havada ? 0.5 : Math.sin(this.faz) * g.bacakGenligi * (hareketli ? 1 : 0.3);
    const sagPence = yan > 0 ? p.pence : 0;
    const solPence = yan > 0 ? 0 : p.pence;
    if (onSol) onSol.rotation.x = salinim - p.on - solPence;
    if (onSag) onSag.rotation.x = (havada ? salinim : -salinim) - p.on - sagPence;
    if (arkaSag) arkaSag.rotation.x = salinim + p.arka;
    if (arkaSol) arkaSol.rotation.x = (havada ? salinim : -salinim) + p.arka;

    const nefes = Math.sin(this.zaman * (2.1 + bitkin * 2.4 + tetik * 0.8)) * (1 + bitkin * 2.2 + tetik);
    if (govde) {
      const r = g.yaricap;
      const taban = g.eklemler.govde[1];
      const kanatVurusu = havada
        ? Math.cos(this.zaman * (g.kanatSikligi ?? 9)) * g.ziplama * (this.binekli ? 0.5 : 1.6)
        : 0;
      const ayakta =
        taban + kanatVurusu + (hareketli ? Math.abs(Math.cos(this.faz)) * g.ziplama : nefes * 0.008 * (0.6 + taban * 0.6));

      // Darbe: önce sert bir savrulma, sonra sönen bir geri yaylanma.
      const kalan = this.sarsinti / this.sarsintiSuresi;
      const siddet = Math.min(2.4, this.sarsintiSiddeti);
      const darbe = kalan > 0 ? Math.sin(Math.pow(1 - kalan, 0.55) * Math.PI) * siddet : 0;
      const titreme = gerilme > 0 ? Math.sin(this.zaman * 70) * 0.012 * (0.5 + r) * gerilme : 0;
      const sersem = this.sersemlik > 0 ? Math.min(1, this.sersemlik * 3) : 0;
      const sallanti = sersem * Math.sin(this.zaman * 7);

      govde.position.x = g.eklemler.govde[0] + titreme + (p.yan * yan + this.darbeX * darbe * 0.28) * r;
      govde.position.y =
        ayakta +
        (r * 0.8 - ayakta) * this.yatma +
        p.yukari * r -
        gerilme * taban * 0.16 * (1 - this.yatma) -
        (tetik * 0.05 + bitkin * 0.07) * taban;
      govde.position.z = g.eklemler.govde[2] + (p.ileri - gerilme * 0.45 + this.darbeZ * darbe * 0.28) * r;
      govde.rotation.x =
        (hareketli ? Math.sin(this.faz * 2) * 0.03 : 0) +
        (havada && !this.binekli ? Math.min(0.22, hiz * 0.03) : 0) +
        p.egim -
        gerilme * 0.2 +
        this.darbeZ * darbe * 0.2 +
        tetik * 0.05 +
        bitkin * 0.06;
      govde.rotation.y = p.donus * yan + tetik * Math.sin(this.zaman * 1.3) * 0.08;
      govde.rotation.z =
        this.yatma * 1.45 * this.dusmeYani + p.yatis * yan - this.darbeX * darbe * 0.22 + sallanti * 0.09 + tetik * Math.sin(this.zaman * 2.6) * 0.025;
      const ezilme = darbe * 0.09 + gerilme * 0.1 + p.ezme;
      govde.scaling.set(1 + ezilme * 0.7, 1 - ezilme, 1 + ezilme * 0.7);
    }
    if (bas) {
      const darbe = this.sarsinti > 0 ? Math.sin((this.sarsinti / this.sarsintiSuresi) * Math.PI) * Math.min(2, this.sarsintiSiddeti) : 0;
      const sersem = this.sersemlik > 0 ? Math.min(1, this.sersemlik * 3) : 0;
      this.seslenme = Math.max(0, this.seslenme - dt);
      const soz = Math.min(1, this.seslenme * 6);
      bas.rotation.x =
        (hareketli ? Math.sin(this.faz * 2 + 0.6) * 0.05 : nefes * 0.02) +
        p.bas +
        gerilme * 0.3 +
        tetik * 0.08 +
        bitkin * 0.22 +
        this.darbeZ * darbe * 0.3 +
        sersem * Math.cos(this.zaman * 7) * 0.16 -
        soz * (0.16 + Math.sin(this.zaman * 21) * 0.13);
      bas.scaling.y = 1 + soz * Math.sin(this.zaman * 21) * 0.05;
      bas.rotation.y += (kistir(this.basBakisi, -1, 1) - bas.rotation.y) * yumusatma(6, dt);
      bas.rotation.z = sersem * Math.sin(this.zaman * 7) * 0.24 - this.darbeX * darbe * 0.25;
    }
    if (kuyruk) {
      const hizli = hareketli || this.dovuste;
      kuyruk.rotation.y = Math.sin(this.zaman * (hizli ? 9 : 3.2)) * (hizli ? 0.3 : 0.2) + p.kuyruk * yan;
      kuyruk.rotation.x = -bitkin * 0.25 + tetik * 0.15;
    }
    if (ozel && g.ozel) {
      if (g.ozel.hareket === "don") {
        // Dönen parça güç toplarken ve hamlede hızlanır.
        ozel.rotation[g.ozel.eksen] += dt * (1.4 + hiz * 3.5 + gerilme * 22 + (hamle ? 12 : 0));
      } else {
        ozel.scaling.setAll(1 + Math.sin(this.zaman * (2.4 + gerilme * 26)) * (0.05 + gerilme * 0.12) + gerilme * 0.22);
      }
    }
    this.kok.rotation.x = -this.burun;
    this.kok.rotation.z = this.yalpa;
    this.renkle(dt, gerilme);
  }

  /** Gövdenin renk çarpanı: darbe parlaması, güç toplama ışığı ve elementin bıraktığı iz. */
  private renkle(dt: number, gerilme: number): void {
    // Beyaz parlama ağır çekimde asılı kalmaz; yoksa asıl görülecek etkiyi örter.
    this.parlamaKalan = Math.max(0, this.parlamaKalan - dt / Math.max(0.2, akis.olcek));
    this.izKalan = Math.max(0, this.izKalan - dt);
    const parlak = this.parlamaKalan / PARLAMA_SURESI;
    if (parlak <= 0 && this.izKalan <= 0 && gerilme <= 0) {
      if (this.renkTemiz) return;
      this.renkTemiz = true;
      this.renk.set(1, 1, 1, 1);
    } else {
      this.renkTemiz = false;
      const iz = Math.min(1, (this.izKalan / this.izSuresi) * 1.6);
      const nabiz = gerilme * (0.6 + 0.4 * Math.sin(this.zaman * 34));
      const kanal = (i: 0 | 1 | 2): number =>
        (1 + (this.izRengi[i] - 1) * iz) * (1 + nabiz * this.toplamaRengi[i] * 0.9) + parlak * 1.7;
      this.renk.set(kanal(0), kanal(1), kanal(2), 1);
    }
    for (const ag of this.boyali) ag.instancedBuffers[VertexBuffer.ColorInstanceKind] = this.renk;
  }

  /** Modeli sahneden kaldırır. */
  kaldir(): void {
    this.kok.dispose(false, false);
  }
}
