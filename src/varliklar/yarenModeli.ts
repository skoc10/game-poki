import {
  Bone,
  BoundingInfo,
  Matrix,
  Mesh,
  Quaternion,
  Skeleton,
  TransformNode,
  Vector3,
  type Scene,
  type ShadowGenerator,
} from "@babylonjs/core";
import { kistir, yumusatma } from "../cekirdek/matematik";
import { akis } from "../cekirdek/zamanAkisi";
import { kademeGorunumu } from "../veri/kademeGorunumu";
import { EBEVEYN, type EklemAdi, type YarenGorunumu, type YarenTuru } from "../veri/yarenTuru";
import { binekYeri } from "../kurallar/binek";
import { yarenMalzemeleri, type YuzeyDegerleri } from "./yarenYuzeyi";
import { govdeHazirla, hazirGovde, oneAl, type GovdeHali, type HazirGovde } from "./yontuDeposu";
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

/** Kürk telleri bu uzaklıktan sonra çizilmez; yarenin boyuyla artar (metre). */
const KURK_MESAFESI = 11;
/** Bundan uzaktaki yaren sade gövdesiyle çizilir (metre); iri olan daha uzağa kadar ayrıntılıdır. */
const SADE_MESAFESI = 15;
/** Kapalı sağ kanadın duruşu: kol geriye ve biraz aşağı, kanadın üst yüzü dışarı bakar. */
const KAPALI = Quaternion.RotationQuaternionFromAxis(
  new Vector3(0.1, -0.52, -0.85).normalize(),
  new Vector3(0.995, 0.052, 0.085).normalize(),
  new Vector3(0, -0.853, 0.522).normalize(),
);
const ACIK = new Quaternion();
/** Ayaklar saniyede bundan sık yere basmaz (radyan/saniye). */
const EN_SIK_ADIM = 17;

/**
 * Bir yaren türünün veriden yontulan modeli ve canlandırması. Gövde tek
 * parçadır; eklemler onu bir iskelet gibi büker, omuz ve diz kırılmadan esner.
 * Türün aynı kademedeki bütün yarenleri tek bir geometriyi paylaşır.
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
  private readonly yuzey: YuzeyDegerleri = { renk: { r: 1, g: 1, b: 1 }, kurkBoyu: 0, siklik: 1 };

  private readonly eklemler: Partial<Record<EklemAdi, TransformNode>> = {};
  private iskelet: Skeleton | null = null;
  private govdeAgi: Mesh | null = null;
  private kurkAgi: Mesh | null = null;
  private uzakAgi: Mesh | null = null;
  /** Üstündeki gövdenin anahtarı. */
  private giyilen = "";
  /** Süren ya da biten son yontma isteğinin anahtarı; eskiyen istek model kurmaz. */
  private istenen = "";
  private kaldirildi = false;
  private faz = 0;
  /** Yürüyüşün ne kadar yerleştiği: 0 duruyor, 1 yürüyor. */
  private yuruyus = 0;
  /** Kanatların gövdeye ne kadar katlandığı: 0 açık, 1 kapalı. */
  private katlama = 1;
  private zaman: number;

  /**
   * @param zamanKaymasi Nefes ve kuyruk hareketinin başlangıç anı; sürüdekiler aynı anda kıpırdamasın diye.
   */
  constructor(
    private readonly sahne: Scene,
    private readonly tur: YarenTuru,
    private readonly golgeler?: ShadowGenerator,
    zamanKaymasi = 0,
    kademe = 0,
  ) {
    this.gorunum = tur.gorunum;
    // Yan yana duran yarenler aynı anda nefes almasın.
    this.zaman = tur.ad.length * 1.7 + zamanKaymasi;
    this.kok = new TransformNode(`yaren-${tur.kimlik}`, sahne);
    this.yuzey.siklik = 1.55 / Math.pow(this.gorunum.boy, 0.75);

    // Eklem ağacı; konumlar modelin ekseninden üst eklemin eksenine çevrilir.
    const adlar = (Object.keys(EBEVEYN) as EklemAdi[]).filter((ad) => this.gorunum.eklemler[ad]);
    for (const ad of adlar) {
      const eklem = new TransformNode(`yaren-${tur.kimlik}-${ad}`, sahne);
      const yer = this.gorunum.eklemler[ad]!;
      const ustu = this.ustEklem(ad);
      const taban = ustu ? this.gorunum.eklemler[ustu]! : [0, 0, 0];
      eklem.parent = ustu ? this.eklemler[ustu]! : this.kok;
      eklem.position.set(yer[0] - taban[0]!, yer[1] - taban[1]!, yer[2] - taban[2]!);
      this.eklemler[ad] = eklem;
    }
    this.bicimle(kademe);
  }

  /** Eklemin, bu türde bulunan en yakın üst eklemi; gövde için null. */
  private ustEklem(ad: EklemAdi): EklemAdi | null {
    if (ad === "govde") return null;
    let ustu: EklemAdi | null = ad === "ozel" ? (this.gorunum.ozel?.ebeveyn ?? "govde") : EBEVEYN[ad];
    while (ustu && !this.gorunum.eklemler[ustu]) ustu = EBEVEYN[ustu];
    return ustu ?? "govde";
  }

  /** Modele, evrim kademesinin gövdesini giydirir. Gövde hazır değilse yontulunca görünür. */
  bicimle(kademe: number): void {
    const anahtar = `${this.tur.kimlik}-${kademe}`;
    if (anahtar === this.istenen) return;
    this.istenen = anahtar;
    for (const hal of ["sade", "yakin"] as const) {
      const hazir = hazirGovde(this.sahne, anahtar, hal);
      if (hazir) {
        this.giydir(anahtar, hal, hazir);
        continue;
      }
      void govdeHazirla(this.sahne, anahtar, hal, kademeGorunumu(this.gorunum, kademe)).then((govde) => {
        if (!this.kaldirildi && this.istenen === anahtar) this.giydir(anahtar, hal, govde);
      });
    }
  }

  /** Gövdesi henüz yontulmadıysa sıranın önüne alır; görünmek üzere olan yaren beklemez. */
  hizlandir(): void {
    if (!this.govdeAgi) oneAl(this.istenen);
  }

  private giydir(anahtar: string, hal: GovdeHali, govde: HazirGovde): void {
    if (this.giyilen !== anahtar) {
      this.giyilen = anahtar;
      for (const ag of [this.govdeAgi, this.kurkAgi, this.uzakAgi]) ag?.dispose();
      this.govdeAgi = this.kurkAgi = this.uzakAgi = null;
    }
    if (!this.iskelet) this.iskelet = this.iskeletKur(govde.eklemler);
    const { deri, kurk } = yarenMalzemeleri(this.sahne);
    const kur = (ad: string, geometri: HazirGovde["geometri"], malzeme: typeof deri): Mesh => {
      const ag = new Mesh(ad, this.sahne);
      geometri.applyToMesh(ag);
      ag.material = malzeme;
      ag.skeleton = this.iskelet;
      ag.parent = this.kok;
      ag.isPickable = false;
      ag.receiveShadows = true;
      ag.metadata = { yuzey: this.yuzey };
      // Kanat açınca, sıçrayınca gövde durağan kutusunun dışına taşar.
      const pay = this.gorunum.yaricap * 0.9;
      ag.setBoundingInfo(
        new BoundingInfo(new Vector3(govde.enAz[0] - pay, govde.enAz[1] - pay * 0.6, govde.enAz[2] - pay), new Vector3(govde.enCok[0] + pay, govde.enCok[1] + pay, govde.enCok[2] + pay)),
      );
      return ag;
    };
    const ag = kur(`${this.kok.name}-${hal}`, govde.geometri, deri);
    this.golgeler?.addShadowCaster(ag, false);
    if (hal === "sade") this.uzakAgi = ag;
    else {
      this.govdeAgi = ag;
      this.kurkAgi = govde.kurk ? kur(`${this.kok.name}-kurk`, govde.kurk, kurk) : null;
    }
    this.kurkle();
  }

  private iskeletKur(adlar: readonly EklemAdi[]): Skeleton {
    const iskelet = new Skeleton(this.kok.name, this.kok.name, this.sahne);
    // Az kemikli gövdelerde matrisler dokuya yazılmadan, doğrudan gönderilir.
    iskelet.useTextureToStoreBoneMatrices = false;
    const kemikler = new Map<EklemAdi, Bone>();
    for (const ad of adlar) {
      const eklem = this.eklemler[ad]!;
      const ustu = this.ustEklem(ad);
      const yer = this.gorunum.eklemler[ad]!;
      const taban = ustu ? this.gorunum.eklemler[ustu]! : [0, 0, 0];
      const kemik = new Bone(ad, iskelet, ustu ? kemikler.get(ustu)! : null, Matrix.Translation(yer[0] - taban[0]!, yer[1] - taban[1]!, yer[2] - taban[2]!));
      kemik.linkTransformNode(eklem);
      kemikler.set(ad, kemik);
    }
    // Gölgelendirici kemik sayısına göre derlenir; hepsi eşit sayıda olunca yeni bir
    // tür göründüğünde derleme beklenmez.
    for (let i = adlar.length; i < Object.keys(EBEVEYN).length; i++) new Bone(`bos-${i}`, iskelet, null, Matrix.Identity());
    return iskelet;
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
    if (!this.govdeAgi) this.hizlandir();
    const g = this.gorunum;
    const { govde, boyun, bas, cene, kuyruk, kuyrukUc, onSol, onSag, arkaSol, arkaSag, ozel } = this.eklemler;
    const { onSolAlt, onSagAlt, arkaSolAlt, arkaSagAlt, kanatSol, kanatSag, kanatSolUc, kanatSagUc } = this.eklemler;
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

    // Adım, bacağın boyuna göre atılır: ayak yerde kaymaz, uzun bacaklı yaren ağır ağır yürür.
    const olcek = this.kok.scaling.x || 1;
    const bacakBoyu = (g.eklemler.arkaSag ?? g.eklemler.onSag)?.[1] ?? g.boy * 0.45;
    const tempo = hiz / Math.sqrt(9.81 * bacakBoyu * olcek);
    const adimAcisi = g.bacakGenligi * kistir(0.6 + tempo * 0.45, 0.6, 1.35);
    this.yuruyus += ((hareketli ? 1 : 0) - this.yuruyus) * yumusatma(9, dt);
    if (hareketli) {
      this.faz += dt * Math.min(EN_SIK_ADIM, (hiz * Math.PI) / (2 * bacakBoyu * olcek * Math.sin(Math.max(0.2, adimAcisi))));
    } else {
      // Dururken bacaklar en yakın dik duruşa döner.
      this.faz -= Math.sin(this.faz) * yumusatma(10, dt);
    }

    // Kanatlar: havada omuzdan çırpılır, ucu gecikerek izler; yerde gövdeye katlanır.
    if (kanatSol && kanatSag) {
      const genlik = g.kanatGenligi ?? 0.5;
      const siklik = g.kanatSikligi ?? 9;
      const katlanir = g.kanatKatlanir !== false;
      const acilma = Math.min(1, Math.abs(p.kanat) * 1.4 + gerilme);
      const katHedefi = havada || !katlanir ? 0 : 1 - acilma;
      this.katlama += (katHedefi - this.katlama) * yumusatma(acilma > 0.2 ? 14 : 5, dt);
      const kat = this.katlama;
      const vurus = havada ? Math.sin(this.zaman * siklik) * genlik + genlik * 0.12 : Math.sin(this.zaman * 2.3) * 0.04;
      const z = vurus * (1 - acilma * 0.6) * (1 - kat) + p.kanat + gerilme * 0.35 - (katlanir ? 0 : 0.12 * this.yatma);
      // Yukarı çekerken kanat ucu içeri kırılır, aşağı vururken gerilir.
      const uc = havada ? -Math.cos(this.zaman * siklik - 0.5) * genlik * 0.55 : -p.kanat * 0.25;
      // Kapalı kanat gövdenin yanına yaslanır, telekleri geriye uzanır; sol kanat sağın aynasıdır.
      Quaternion.RotationYawPitchRollToRef(0, 0, z, ACIK);
      const q = Quaternion.SlerpToRef(ACIK, KAPALI, kat, (kanatSag.rotationQuaternion ??= new Quaternion()));
      (kanatSol.rotationQuaternion ??= new Quaternion()).set(q.x, -q.y, -q.z, q.w);
      kanatSag.scaling.set(1 - kat * 0.38, 1, 1 - kat * 0.3);
      kanatSol.scaling.copyFrom(kanatSag.scaling);
      if (kanatSagUc && kanatSolUc) {
        kanatSagUc.rotation.set(0, -kat * 0.42, uc * (1 - kat));
        kanatSolUc.rotation.set(0, kat * 0.42, -uc * (1 - kat));
      }
    }

    // Çapraz bacaklar birlikte hareket eder; öne gelen ayak dizden kırılıp yerden kalkar. Havada bacaklar geriye toplanır.
    const sagPence = yan > 0 ? p.pence : 0;
    const solPence = yan > 0 ? 0 : p.pence;
    const bacakla = (ust: TransformNode | undefined, alt: TransformNode | undefined, faz: number, ek: number, pence: number): void => {
      if (!ust) return;
      const salinim = Math.sin(faz) * adimAcisi * this.yuruyus;
      ust.rotation.x = havada ? 0.75 : salinim + ek - pence;
      if (alt) alt.rotation.x = havada ? 0.5 : Math.max(0, -Math.cos(faz)) * adimAcisi * 1.25 * this.yuruyus + tetik * 0.06 - pence * 0.35 + Math.max(0, p.ezme) * 0.8;
    };
    bacakla(onSag, onSagAlt, this.faz + Math.PI, -p.on, sagPence);
    bacakla(onSol, onSolAlt, this.faz, -p.on, solPence);
    bacakla(arkaSag, arkaSagAlt, this.faz + 0.45, p.arka, 0);
    bacakla(arkaSol, arkaSolAlt, this.faz + Math.PI + 0.45, p.arka, 0);

    const nefes = Math.sin(this.zaman * (2.1 + bitkin * 2.4 + tetik * 0.8)) * (1 + bitkin * 2.2 + tetik);
    if (govde) {
      const r = g.yaricap;
      const taban = g.eklemler.govde[1];
      const kanatVurusu = havada
        ? Math.cos(this.zaman * (g.kanatSikligi ?? 9)) * g.ziplama * (this.binekli ? 0.5 : 1.6)
        : 0;
      const ayakta =
        taban + kanatVurusu + (hareketli ? Math.abs(Math.cos(this.faz)) * g.ziplama * Math.min(1.3, 0.4 + tempo) : nefes * 0.008 * (0.6 + taban * 0.6));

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
      // Boynu olan yaren başını boynuyla birlikte çevirir.
      const bakis = kistir(this.basBakisi, -1.15, 1.15);
      const boyunPayi = boyun ? 0.45 : 0;
      bas.rotation.y += (bakis * (1 - boyunPayi) - bas.rotation.y) * yumusatma(6, dt);
      bas.rotation.z = sersem * Math.sin(this.zaman * 7) * 0.24 - this.darbeX * darbe * 0.25;
      if (boyun) {
        boyun.rotation.y += (bakis * boyunPayi - boyun.rotation.y) * yumusatma(5, dt);
        boyun.rotation.x = (p.bas + gerilme * 0.3 + bitkin * 0.3) * 0.4 + nefes * 0.012 + this.darbeZ * darbe * 0.15 + (hareketli ? Math.sin(this.faz * 2) * 0.04 : 0) - soz * 0.08;
        bas.rotation.x *= 0.8;
      }
      if (cene) {
        // Ağız konuşurken heceyle, ısırırken darbeye kadar, kükrerken boydan boya açılır.
        const t = hamle ? hamle.gecen / hamle.sure : 0;
        const acik =
          !hamle ? 0 : hamle.tur === "isir" ? Math.sin(Math.min(1, t / HAMLELER.isir.darbe) * Math.PI) * 0.6 : hamle.tur === "kukre" || hamle.tur === "tukur" ? Math.sin(kistir((t - 0.15) / 0.75, 0, 1) * Math.PI) * 0.62 : 0.1;
        cene.rotation.x = Math.max(acik, soz * (0.24 + Math.sin(this.zaman * 21) * 0.18), darbe * 0.16, gerilme * 0.2, this.yatma * 0.12, bitkin * (0.1 + nefes * 0.015));
      }
    }
    if (kuyruk) {
      const hizli = hareketli || this.dovuste;
      const yuzer = !arkaSag;
      const siklik = yuzer ? 2.2 + Math.min(5, hiz * 0.9) : hizli ? 5.5 : 2.2;
      const genlik = yuzer ? 0.16 + Math.min(0.2, hiz * 0.05) : hizli ? 0.2 : 0.13;
      const dalga = Math.sin(this.zaman * siklik) * genlik;
      const gecikme = Math.sin(this.zaman * siklik - 0.95) * genlik * 1.5;
      const eksen = g.kuyrukDikey ? "x" : "y";
      kuyruk.rotation.set(-bitkin * 0.25 + tetik * 0.12, p.kuyruk * yan * 0.75, 0);
      kuyruk.rotation[eksen] += dalga;
      if (kuyrukUc) {
        kuyrukUc.rotation.set(tetik * 0.08, p.kuyruk * yan * 0.5, 0);
        kuyrukUc.rotation[eksen] += gecikme;
      }
      if (yuzer && govde && !kanatSag) govde.rotation[eksen] -= dalga * 0.35;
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
    this.kurkle();
  }

  /** Kürk telleri yakından görünür; uzaklaştıkça kısalıp gövdeye karışır. */
  private kurkle(): void {
    if (!this.govdeAgi) {
      this.uzakAgi?.setEnabled(true);
      return;
    }
    const goz = this.sahne.activeCamera?.globalPosition;
    const olcek = this.kok.scaling.x;
    const sinir = KURK_MESAFESI + this.gorunum.boy * olcek * 5;
    const uzaklik = goz ? Vector3.Distance(goz, this.kok.absolutePosition) : 0;
    // Uzakta sade gövde çizilir. Sınırda gidip gelen yaren iki gövde arasında titremesin diye dönüş payı bırakılır.
    const sade = this.uzakAgi !== null && uzaklik > SADE_MESAFESI + this.gorunum.boy * olcek * 6 + (this.govdeAgi.isEnabled(false) ? 1.5 : 0);
    this.govdeAgi.setEnabled(!sade);
    this.uzakAgi?.setEnabled(sade);
    if (!this.kurkAgi) return;
    const oran = kistir((sinir - uzaklik) / (sinir * 0.35), 0, 1);
    this.yuzey.kurkBoyu = (this.gorunum.kurkBoyu ?? 0) * oran;
    this.kurkAgi.setEnabled(oran > 0.02);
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
      Object.assign(this.yuzey.renk, { r: 1, g: 1, b: 1 });
    } else {
      this.renkTemiz = false;
      const iz = Math.min(1, (this.izKalan / this.izSuresi) * 1.6);
      const nabiz = gerilme * (0.6 + 0.4 * Math.sin(this.zaman * 34));
      const kanal = (i: 0 | 1 | 2): number =>
        (1 + (this.izRengi[i] - 1) * iz) * (1 + nabiz * this.toplamaRengi[i] * 0.9) + parlak * 1.7;
      Object.assign(this.yuzey.renk, { r: kanal(0), g: kanal(1), b: kanal(2) });
    }
  }

  /** Modeli sahneden kaldırır. */
  kaldir(): void {
    this.kaldirildi = true;
    this.iskelet?.dispose();
    this.kok.dispose(false, false);
  }
}
