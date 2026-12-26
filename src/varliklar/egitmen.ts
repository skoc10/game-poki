import { MeshBuilder, TransformNode, type Mesh, type Scene, type Vector3 } from "@babylonjs/core";
import { aciFarki, yumusatma } from "../cekirdek/matematik";
import { SU_SEVIYESI } from "../dunya/arazi";
import type { Dunya } from "../dunya/dunya";
import { hareketCozumle } from "../dunya/hareket";
import { EGITMEN_BASLANGIC } from "../dunya/ustaOcagiDuzeni";
import { duzRenk, isiyanRenk, kenarIsigi } from "../cekirdek/malzeme";

/** Yürüme hızı (metre/saniye). */
export const YURUME_HIZI = 2.8;
/** Koşma hızı (metre/saniye). */
export const KOSU_HIZI = 6;
/** Hedef gösterme ve kristal fırlatma hareketlerinin süresi (saniye). */
const ISARET_SURESI = 0.75;
const FIRLATMA_SURESI = 0.6;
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
    nakis: duzRenk(sahne, "egitmenNakis", 0.88, 0.8, 0.6),
    kemer: duzRenk(sahne, "egitmenKemer", 0.3, 0.19, 0.12),
    toka: duzRenk(sahne, "egitmenToka", 0.9, 0.74, 0.3),
    ak: duzRenk(sahne, "egitmenAk", 1, 1, 1),
    yanak: duzRenk(sahne, "egitmenYanak", 0.93, 0.62, 0.52),
    kristal: isiyanRenk(sahne, "egitmenKristal", 0.42, 0.93, 0.86),
  };
  // Kenarlardan vuran hafif ışık, eğitmeni arka plandan ayırır.
  for (const malzeme of Object.values(renkler)) kenarIsigi(malzeme, 0.12);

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
    // Çizmenin kıvrık konçu ve koyu tabanı.
    ekle(kutu(`${ad}Konc`, 0.2, 0.07, 0.22), kalca, "heybe", 0, -0.5, 0.01);
    ekle(kutu(`${ad}Taban`, 0.19, 0.04, 0.3), kalca, "kemer", 0, -0.69, 0.04);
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
  // Pançonun eteğinde nakışlı kuşak, altında kemer ve tokası.
  const etek = MeshBuilder.CreateCylinder("pancoEtek", { height: 0.07, diameterTop: 0.585, diameterBottom: 0.64, tessellation: 6 }, sahne);
  etek.convertToFlatShadedMesh();
  ekle(etek, govde, "nakis", 0, 0.725, 0);
  const yaka = MeshBuilder.CreateCylinder("pancoYaka", { height: 0.05, diameterTop: 0.31, diameterBottom: 0.36, tessellation: 6 }, sahne);
  yaka.convertToFlatShadedMesh();
  ekle(yaka, govde, "nakis", 0, 1.235, 0);
  ekle(kutu("kemer", 0.36, 0.07, 0.24), govde, "kemer", 0, 0.7, 0);
  ekle(kutu("toka", 0.08, 0.08, 0.02), govde, "toka", 0, 0.7, 0.125);
  // Kemerde asılı Yuva Kristali: ışıyan gövde ve sarı kuşak.
  const kristal = MeshBuilder.CreatePolyhedron("belKristali", { type: 1, size: 0.055 }, sahne);
  ekle(kristal, govde, "kristal", 0.2, 0.66, 0.09).scaling.y = 1.35;
  ekle(kutu("belKristaliKusak", 0.1, 0.022, 0.1), govde, "toka", 0.2, 0.66, 0.09);
  // Heybenin göğüsten geçen kayışı.
  const kayis = ekle(kutu("heybeKayisi", 0.05, 0.52, 0.02), govde, "heybe", 0, 1.02, 0.19);
  kayis.rotation.z = 0.62;
  kayis.rotation.x = -0.26;

  // Kollar: omuzdan dönen eklemler.
  const kol = (ad: string, x: number): TransformNode => {
    const omuz = eklem(`${ad}Omuz`, x, 1.2, 0);
    ekle(kutu(`${ad}Kol`, 0.1, 0.44, 0.1), omuz, "gomlek", 0, -0.22, 0);
    ekle(kutu(`${ad}El`, 0.09, 0.09, 0.09), omuz, "ten", 0, -0.48, 0);
    // Kol ağzında nakışlı bilek bandı, omuzda pançonun kanadı.
    ekle(kutu(`${ad}Bilek`, 0.115, 0.05, 0.115), omuz, "nakis", 0, -0.42, 0);
    ekle(kutu(`${ad}Omuzluk`, 0.15, 0.13, 0.19), omuz, "panco", 0, -0.04, 0);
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

  // Gözlerdeki ışık, kaşlar, ağız, yanaklar ve alna düşen perçem.
  ekle(kutu("solGozIsigi", 0.014, 0.018, 0.01), govde, "ak", -0.062, 1.527, 0.19);
  ekle(kutu("sagGozIsigi", 0.014, 0.018, 0.01), govde, "ak", 0.078, 1.527, 0.19);
  ekle(kutu("solKas", 0.06, 0.016, 0.02), govde, "sac", -0.07, 1.565, 0.176).rotation.z = 0.1;
  ekle(kutu("sagKas", 0.06, 0.016, 0.02), govde, "sac", 0.07, 1.565, 0.176).rotation.z = -0.1;
  ekle(kutu("agiz", 0.05, 0.014, 0.02), govde, "kemer", 0, 1.44, 0.172);
  ekle(kutu("solYanak", 0.04, 0.026, 0.02), govde, "yanak", -0.115, 1.465, 0.15);
  ekle(kutu("sagYanak", 0.04, 0.026, 0.02), govde, "yanak", 0.115, 1.465, 0.15);
  ekle(kutu("burun", 0.03, 0.035, 0.03), govde, "ten", 0, 1.49, 0.19);
  const percem = ekle(kutu("percem", 0.2, 0.07, 0.07), govde, "sac", 0.03, 1.655, 0.14);
  percem.rotation.z = -0.22;
  percem.rotation.x = 0.3;
  ekle(kutu("solKulak", 0.03, 0.06, 0.05), govde, "ten", -0.19, 1.51, 0);
  ekle(kutu("sagKulak", 0.03, 0.06, 0.05), govde, "ten", 0.19, 1.51, 0);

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
  /** Süren el hareketi: yoldaşa hedef gösterme ya da kristal fırlatma. */
  private hareket: { tur: "isaret" | "firlatma"; gecen: number } | null = null;
  /** El hareketi sırasında dönülen yön. */
  private bakisYonu: number | null = null;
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

  /** Yoldaşına hedefi gösterir: verilen noktaya döner ve kolunu uzatır. */
  isaretEt(x: number, z: number): void {
    this.bakisYonu = Math.atan2(x - this.x, z - this.z);
    this.hareket = { tur: "isaret", gecen: 0 };
  }

  /** Kristali fırlatır: verilen noktaya döner, kolunu geriye alıp savurur. */
  firlat(x: number, z: number): void {
    this.bakisYonu = Math.atan2(x - this.x, z - this.z);
    this.yon = this.bakisYonu;
    this.hareket = { tur: "firlatma", gecen: 0 };
  }

  /** Eğitmeni verilen yere koyar; hızı sıfırlanır. */
  isinla(x: number, z: number): void {
    this.x = x;
    this.z = z;
    this.hizX = 0;
    this.hizZ = 0;
    this.hiz = 0;
    this.model.kok.position.set(x, this.zeminYuksekligi(), z);
  }

  /**
   * Yarenin sırtında oturur; `guncelle` yerine her karede çağrılır.
   * @param yer Oturduğu nokta (dünya konumu).
   * @param burun Bineğin öne arkaya eğimi, @param yalpa yana yatışı (radyan).
   * @param hizOrani Bineğin hızı (0–1); eğitmen hızlandıkça öne eğilir.
   */
  otur(yer: Vector3, yon: number, burun: number, yalpa: number, hizOrani: number, dt: number): void {
    this.zaman += dt;
    this.x = yer.x;
    this.z = yer.z;
    this.yon = yon;
    this.hiz = 0;
    const { kok, govde, solBacak, sagBacak, solKol, sagKol, atkiUcu } = this.model;
    // Kalça oturulan noktaya gelsin diye gövde bacak boyu kadar aşağı iner.
    kok.position.set(yer.x, yer.y - 0.66, yer.z);
    kok.rotation.set(-burun, yon, yalpa);
    const t = yumusatma(9, dt);
    const sars = Math.sin(this.zaman * 9) * 0.03 * hizOrani;
    const kur = (dugum: TransformNode, x: number, z: number): void => {
      dugum.rotation.x += (x - dugum.rotation.x) * t;
      dugum.rotation.z += (z - dugum.rotation.z) * t;
    };
    // Bacaklar iki yana açılıp öne kıvrılır, eller eyeri tutar.
    kur(solBacak, -1.05, -0.62);
    kur(sagBacak, -1.05, 0.62);
    kur(solKol, -0.95 - hizOrani * 0.35 + sars, 0.12);
    kur(sagKol, -0.95 - hizOrani * 0.35 - sars, -0.12);
    kur(govde, 0.1 + hizOrani * 0.38, 0);
    govde.position.y = sars;
    atkiUcu.rotation.x += (0.4 + hizOrani * 1.25 + Math.sin(this.zaman * 13) * 0.14 * hizOrani - atkiUcu.rotation.x) * t;
    this.elHareketi(dt);
  }

  /**
   * Salın kıçında ayakta durur; `guncelle` yerine her karede çağrılır.
   * @param yer Ayaklarının bastığı nokta.
   * @param kurekFazi Kürek çekişinin fazı (radyan).
   * @param yelken Yelkenin açıklığı (0–1); açıkken kürek dümen olur.
   */
  dumende(yer: Vector3, yon: number, burun: number, yalpa: number, kurekFazi: number, yelken: number, dt: number): void {
    this.zaman += dt;
    this.x = yer.x;
    this.z = yer.z;
    this.yon = yon;
    this.hiz = 0;
    const { kok, govde, solBacak, sagBacak, solKol, sagKol, atkiUcu } = this.model;
    kok.position.copyFrom(yer);
    // Güverte yatarken ayakta kalmak için gövdesini biraz ters yöne verir.
    kok.rotation.set(-burun * 0.55, yon, yalpa * 0.55);
    const t = yumusatma(9, dt);
    const cekis = Math.sin(kurekFazi) * (1 - yelken);
    solBacak.rotation.x += (-0.14 - solBacak.rotation.x) * t;
    sagBacak.rotation.x += (0.16 - sagBacak.rotation.x) * t;
    solBacak.rotation.z += (-0.12 - solBacak.rotation.z) * t;
    sagBacak.rotation.z += (0.12 - sagBacak.rotation.z) * t;
    solKol.rotation.x += (-1.05 + cekis * 0.4 - solKol.rotation.x) * t;
    solKol.rotation.z += (0.55 - solKol.rotation.z) * t;
    sagKol.rotation.x += (-0.8 + cekis * 0.5 - sagKol.rotation.x) * t;
    sagKol.rotation.z += (0.3 - sagKol.rotation.z) * t;
    govde.rotation.x += (0.06 + cekis * 0.14 - govde.rotation.x) * t;
    govde.position.y = Math.sin(this.zaman * 1.7) * 0.006;
    atkiUcu.rotation.x += (0.55 + yelken * 0.6 + Math.sin(this.zaman * 6) * 0.15 - atkiUcu.rotation.x) * t;
    this.elHareketi(dt);
  }

  /** Binekten indi: yeniden ayakları üstünde durur. */
  kalk(): void {
    const { kok, govde, solBacak, sagBacak } = this.model;
    kok.rotation.set(0, this.yon, 0);
    govde.rotation.set(0, 0, 0);
    solBacak.rotation.z = 0;
    sagBacak.rotation.z = 0;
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
      this.bakisYonu = null;
    } else if (this.bakisYonu !== null) {
      // Dururken verilen komutta hedefe döner.
      this.yon += aciFarki(this.bakisYonu, this.yon) * yumusatma(12, dt);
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

    this.elHareketi(dt);

    const hedefAtki = 0.22 + oran * 1.0 + Math.sin(this.zaman * 5.5) * (0.04 + oran * 0.1);
    atkiUcu.rotation.x += (hedefAtki - atkiUcu.rotation.x) * yumusatma(9, dt);
  }

  /** Hedef gösterme ve fırlatma: yürüyüşün ya da oturuşun kol duruşunun üstüne biner. */
  private elHareketi(dt: number): void {
    const { sagKol } = this.model;
    const hareket = this.hareket;
    if (hareket) {
      hareket.gecen += dt;
      const sure = hareket.tur === "isaret" ? ISARET_SURESI : FIRLATMA_SURESI;
      const t = hareket.gecen / sure;
      if (t >= 1) {
        this.hareket = null;
        this.bakisYonu = null;
      } else if (hareket.tur === "isaret") {
        // Kol hızla ileri uzanır, bir süre hedefi gösterir, sonra iner.
        const kalkis = Math.min(1, t / 0.18) * Math.min(1, (1 - t) / 0.3);
        sagKol.rotation.x = sagKol.rotation.x * (1 - kalkis) - 1.5 * kalkis;
        sagKol.rotation.z = 0.1 * (1 - kalkis);
      } else {
        // Kol önce geriye ve yukarı gerilir, sonra öne doğru savrulur.
        // Açı 0 iken kol aşağıda, 2.9 iken başın arkasında yukarıdadır.
        const aci = t < 0.3 ? (t / 0.3) * 2.9 : 2.9 - Math.min(1, (t - 0.3) / 0.2) * 2.3;
        const agirlik = Math.min(1, (1 - t) / 0.3);
        sagKol.rotation.x = sagKol.rotation.x * (1 - agirlik) - aci * agirlik;
      }
    }
  }
}
