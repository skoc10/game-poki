import { Matrix, MeshBuilder, Vector3, type Mesh, type Scene } from "@babylonjs/core";
import type { Arayuz, KoleksiyonSatiri, TaramaBilgisi } from "../arayuz/arayuz";
import { BASLANGIC } from "../dunya/arazi";
import { ADALAR, adaBul } from "../dunya/adalar";
import type { Dunya } from "../dunya/dunya";
import { obadaMi } from "../dunya/yapiDuzeni";
import { arenaOdulu, girisDurumu, meydanDurumu } from "../kurallar/arena";
import {
  BASLANGIC_SEVIYESI,
  azamiCan,
  canOrani,
  deneyimEkle,
  dovusDeneyimi,
  dovusebilirMi,
  gerekenDeneyim,
  gucCarpani,
  ozellikler,
  type YarenBireyi,
} from "../kurallar/birey";
import { seviyeFarkiYazisi } from "../kurallar/yabanilSeviye";
import { Koleksiyon, SAHA_SINIRI } from "../kurallar/koleksiyon";
import { kristaliKirarMi, yakalamaOlasiligi } from "../kurallar/yakalama";
import { Dovus, type HasarOlayi } from "../savas/dovus";
import { halka, kivilcim, patlama, toz } from "../savas/efektler";
import { KristalAtisi } from "../savas/kristalAtisi";
import type { Egitmen } from "../varliklar/egitmen";
import { Halk, type ArenaSahnesi, type ObaSakini } from "../varliklar/halk";
import { YabanHayat } from "../varliklar/yabanHayat";
import { Yaren } from "../varliklar/yaren";
import { ELEMENTLER } from "../veri/elementler";
import { INIS_IRTIFASI, binilebilirMi } from "../kurallar/binek";
import { denizYolu, type DenizYolu } from "../kurallar/sal";
import { gucAdi, kademe, kademeSirasi, yarenAdi } from "../veri/evrimler";
import { bilinenGucSayisi, gelistirmeBedeli, turunGucleri } from "../veri/gucler";
import { YAREN_TURLERI, type Mizac } from "../veri/yarenler";
import { ARENA_YARICAPI, odulYazisi } from "../veri/yerler";
import { Binicilik } from "./binicilik";
import { Danisman } from "./danisman";
import { Denizcilik } from "./denizcilik";
import { DovusKamerasi } from "./dovusKamerasi";
import type { Girdi } from "./girdi";
import type { TakipKamerasi } from "./kamera";
import { isiyanRenk } from "./malzeme";
import { parcayaUzaklik } from "./matematik";
import { yanindaYurur, yoldasYeri, type YoldasYani } from "../kurallar/yoldasYeri";
import { ses } from "./ses";
import { yarenSesi } from "./yarenSesi";
import { akis } from "./zamanAkisi";

/** Bir yarenin hedef alınabildiği en uzak mesafe (metre). */
const HEDEF_MENZILI = 17;
/** Hedefin, bakış yönünden en fazla sapabileceği açı (radyan). */
const HEDEF_ACISI = 0.5;
/** Dövüş başlarken yoldaş eğitmenden bundan uzaktaysa önce yanına gelir (metre). */
const YOLDAS_YAKINLIGI = 12;
/** Bu kadar yakındaki yaren, bakış yönünden çok sapsa da hedef alınır (metre). */
const YAKIN_HEDEF = 3;
/** Eğitmen dövüşten bu kadar uzaklaşırsa yoldaş geri çağrılır (metre). */
const AYRILMA_MESAFESI = 30;
/** Bir dövüş bittikten sonra yırtıcıların yeniden saldırmadan önce beklediği süre (saniye). */
const SALDIRI_MOLASI = 7;
/** Bayılan yoldaşın kristaline dönmeden önce yerde kaldığı süre (saniye). */
const BAYGIN_KALMA = 1.5;
const KUCULME_SURESI = 0.3;
const BUYUME_SURESI = 0.35;
/** Usta Ocağı'nın çevresinde yarenlerin çabuk dinlendiği alanın yarıçapı (metre). */
const OCAK_YARICAPI = 10;
/** Eğitmen arenanın çitinden bu kadar uzaklaşırsa meydan okuma biter (metre). */
const ARENADAN_AYRILMA = 9;
/** Arenada iki dövüş arasındaki soluklanma (saniye). */
const DOVUS_ARASI = 1.6;
/** Arena yarenlerinin, meydan okuma bittikten sonra toparlanma süresi (saniye). */
const KADRO_TOPARLANMASI = 4;
/** Görev satırındaki yön okları; kameranın baktığı yönden saat yönünde. */
const YON_OKLARI = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];
/** Koleksiyon penceresi açıkken içeriğin yenilenme aralığı (saniye). */
const PENCERE_YENILEME = 0.5;

/** Bu kadar yakınına gelinen yaren adını söyleyerek selam verir (metre). */
const SELAM_MESAFESI = 9;
/** Yüzen yarenlerin salın ortasına bırakması gereken açıklık (metre). */
const SAL_BOSLUGU = 2.1;
/** Tabletin tarayabildiği en uzak mesafe (metre). */
const TARAMA_MENZILI = 130;
/** Yaren, ekranın ortasındaki imlece bu kadar yakınsa taranır (piksel). */
const NISAN_YARICAPI = 46;

/** Tablet açıkken kameranın sağa kayması (metre). */
const TARAMA_KAYMASI = 1.25;

const YASAM_ADI = { kara: "Kara", su: "Deniz", hava: "Gök" } as const;

const MIZAC_ADI: Record<Mizac, string> = {
  baslangic: "Yoldaş",
  uysal: "Uysal",
  urkek: "Ürkek",
  inatci: "İnatçı",
  yirtici: "Yırtıcı",
  dev: "Dev",
};

const GUC_TUSLARI = ["Digit1", "Digit2", "Digit3"];
/** Yenilen yabanıl yarenin bıraktığı Güç Özü: sıradan yaren ve dev. */
const YABANIL_OZU = 1;
const DEV_OZU = 3;
/** Birden fazla yarenle kazanılan dövüşte her birinin aldığı deneyim payı. */
const ORTAK_DENEYIM_PAYI = 0.75;

/** Binekteyken bu kadar yukarıdaki ya da aşağıdaki yaren hedef alınabilir (metre). */
const BINEK_HEDEF_YUKSEKLIGI = 14;
/** Yere bu hızdan sert düşen yaren toz kaldırır (metre/saniye). */
const SERT_INIS = 2;

const SAYI_TUSLARI = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9"];

function sureYaz(saniye: number): string {
  const tam = Math.ceil(saniye);
  return `${Math.floor(tam / 60)}:${String(tam % 60).padStart(2, "0")}`;
}

/**
 * Oyunun macera kısmı: yabanıl yarenler, hedef seçme, yoldaşı dövüşe salma,
 * Yuva Kristali ile yakalama, koleksiyon ve seviyeler.
 */
export class Macera {
  readonly koleksiyon = new Koleksiyon();
  readonly yaban: YabanHayat;
  /** Obaların ev sahipleri, arena bekçileri ve arena yarenleri. */
  readonly halk: Halk;
  /** Oyuncunun yanında yürüyen yaren; yoldaş bayıldıysa ya da seçilmediyse null. */
  yoldas: Yaren | null = null;
  /** Yoldaşın yanında dışarıda duran destek yarenler; dövüşe onunla birlikte girerler. */
  readonly destekler: Yaren[] = [];
  /** Dövüşte dönüşmüş duran yabanıl alfa; dövüş bitince küçük haline döner. */
  private donusenYabanil: Yaren | null = null;
  /** Ayak basılan açık deniz adaları. */
  private readonly gorulenAdalar = new Set<string>();
  /** Süren dövüş. */
  dovus: Dovus | null = null;
  /** Hedef alınan yabanıl yaren. */
  hedef: Yaren | null = null;

  /** Yarenin sırtında yolculuk. */
  readonly binicilik: Binicilik;
  /** Odun toplama, sal ve denizde yolculuk. */
  readonly denizcilik: Denizcilik;
  /** Sala sığmadığı için kristalinde bekleyen yoldaş; karaya çıkınca geri gelir. */
  private karadaBekleyen = false;
  /** Yaklaşılan yareni anlatan ve karşılaştıran danışman. */
  private readonly danisman: Danisman;
  /** Dövüşün kamera açılarını ve ağır çekimlerini seçen yönetmen. */
  private readonly yonetmen: DovusKamerasi;
  /** İri yoldaşın eğitmenin hangi yanında yürüdüğü. */
  private readonly yoldasYani: YoldasYani = { yon: 0, yan: 1 };
  /** Son dövüşülen yaren; bayılıp yere düşerken de izlenir. */
  private sonRakip: Yaren | null = null;

  private atis: KristalAtisi | null = null;
  private atisIslendi = false;
  private readonly isaret: Mesh;
  /** Belirirken büyüyen yarenler. */
  private readonly buyuyenler: Yaren[] = [];
  /** Kristaline dönen (kaybolan) yoldaşlar. */
  private readonly gidenler: Array<{ yaren: Yaren; bekleme: number; kuculme: number }> = [];
  /** Süren arena meydan okuması: hangi arenada, kaçıncı rakipte, sıradaki dövüşe ne kadar kaldı. */
  private meydan: { sahne: ArenaSahnesi; sira: number; ara: number } | null = null;
  private sonGorev = "";
  private saldiriMolasi = 0;
  private pencereSayaci = 0;
  private zaman = 0;

  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    private readonly arayuz: Arayuz,
    private readonly girdi: Girdi,
    private readonly egitmen: Egitmen,
    private readonly kamera: TakipKamerasi,
  ) {
    this.yaban = new YabanHayat(sahne, dunya);
    this.halk = new Halk(sahne, dunya);
    this.binicilik = new Binicilik(sahne, dunya, arayuz, girdi, egitmen, kamera);
    this.danisman = new Danisman(arayuz);
    this.denizcilik = new Denizcilik(sahne, dunya, arayuz, egitmen, kamera);
    this.denizcilik.binilince = () => this.salaBinildi();
    this.denizcilik.inilince = () => {
      this.yoldas?.takibeDon();
      this.arayuz.bildir("Karadasın! Salın burada seni bekler");
    };
    this.yonetmen = new DovusKamerasi(kamera, dunya);

    // Söylenen ad, söyleyenin başının üstünde yazıyla da görünür.
    yarenSesi.duyulunca = (yaren, soz) => {
      const nokta = this.ekranaCevir(yaren.x, yaren.model.kok.position.y + yaren.boy + 0.3, yaren.z);
      if (nokta) this.arayuz.sozGoster(nokta.x, nokta.y, soz);
    };

    // Hedefin başının üstünde duran, aşağı bakan işaret.
    this.isaret = MeshBuilder.CreateCylinder(
      "hedefIsareti",
      { height: 0.3, diameterTop: 0.24, diameterBottom: 0, tessellation: 4 },
      sahne,
    );
    this.isaret.material = isiyanRenk(sahne, "hedefIsaretiRengi", 0.95, 0.72, 0.2);
    this.isaret.isPickable = false;
    this.isaret.setEnabled(false);
  }

  /** Usta Ocağı'nda seçilen yaren koleksiyonun ilk üyesi ve yoldaş olur. */
  yoldasBelirle(yaren: Yaren): void {
    yaren.birey = this.koleksiyon.yeni(yaren.tur.kimlik, BASLANGIC_SEVIYESI);
    this.yoldas = yaren;
  }

  /**
   * Macerayı bir kare ilerletir. Yarenlerin niyetlerini belirlediği için
   * eğitmenden sonra çağrılmalıdır.
   * @param oynaniyor Açılış ekranı kapandı mı.
   * @param gercekDt Karenin, ağır çekimden etkilenmeyen süresi.
   */
  guncelle(dt: number, oynaniyor: boolean, gercekDt: number): void {
    this.zaman += dt;
    this.saldiriMolasi = Math.max(0, this.saldiriMolasi - dt);
    const pencereAcikti = this.arayuz.pencereAcik;
    const kosuyor = this.girdi.kosuyorMu() && this.egitmen.hiz > 3.5;
    this.yaban.dusun(dt, this.egitmen, kosuyor, this.binicilik.yuksekte || this.denizcilik.binili);
    this.yonetmen.guncelle(gercekDt);

    if (oynaniyor) {
      if (pencereAcikti) {
        if (this.arayuz.taramaAcik) this.taramaAc(false);
        this.pencereTuslari(dt);
      } else {
        this.hedefSec();
        this.tuslar();
        this.taramaGuncelle();
        this.kisilerleKonus();
        this.adaKesfi();
        this.saldirganiKarsila();
      }
      // Pencere açıkken dövüş ve atış bekler.
      if (!this.arayuz.pencereAcik) {
        this.meydanGuncelle(dt);
        this.dovusGuncelle(dt);
        this.alfalariEsle();
        this.atisGuncelle(dt);
        this.koleksiyon.zamanGecir(
          dt,
          this.ocakBasinda(),
          this.dovus ? this.dovus.ayaktakiler.map((yaren) => yaren.birey.no) : [],
        );
        this.yoldasiGeriGetir();
        this.destekleriEsle();
      }
    }

    this.yaban.ilerlet(dt, this.egitmen);
    this.salinOnundenCekil();
    this.halk.guncelle(dt, this.zaman, this.egitmen, this.dovus?.rakip ?? null);
    this.yoldas?.guncelle(dt, this.yoldasinLideri());
    this.binicilik.otur(dt);
    this.denizcilik.guncelle(dt, oynaniyor && this.koleksiyon.sayi > 0);
    this.kadrajiAyarla();
    // Destekler tek sıra halinde yürür: her biri bir öndekini izler.
    let oncu: { x: number; z: number } = this.yoldas ?? this.egitmen;
    for (const destek of this.destekler) {
      destek.guncelle(dt, oncu);
      oncu = destek;
    }
    this.inisleriGoster();
    this.gecisleriGuncelle(dt);
    this.isaretGuncelle();
    this.danismaniGuncelle(gercekDt, oynaniyor);
    // Dövüş ve pencere yokken çevredeki yarenler kendi kendine seslenir.
    const sakin = oynaniyor && !this.dovus && !this.arayuz.pencereAcik;
    yarenSesi.guncelle(gercekDt, sakin ? [...this.yaban.yarenler, ...(this.yoldas ? [this.yoldas] : [])] : []);
    this.arayuzGuncelle(oynaniyor);
  }

  // -------------------------------------------------------------------------
  // Girdi
  // -------------------------------------------------------------------------

  private tuslar(): void {
    const girdi = this.girdi;
    if (this.koleksiyon.sayi === 0) return;

    if (girdi.basildiMi("KeyR")) this.binmeTusu();
    if (girdi.basildiMi("KeyM")) this.arayuz.bildir(yarenSesi.degistir() ? "Yarenlerin sesi açık" : "Yarenlerin sesi kapalı");
    if (girdi.basildiMi("KeyV")) {
      this.yonetmen.ayar = this.yonetmen.ayar === "tam" ? "kisa" : "tam";
      this.arayuz.bildir(
        this.yonetmen.ayar === "tam"
          ? "Dövüş sahneleri: tam (büyük güçlerde kamera yakına girer)"
          : "Dövüş sahneleri: kısa (kamera sende kalır)",
      );
    }
    if (girdi.basildiMi("KeyF")) {
      if (this.dovus) this.geriCagir("geri çağırdın");
      else if (this.meydan) this.meydandanCik(`${this.meydan.sahne.arena.ad}: meydan okumadan çekildin`);
      else if (this.hedef) {
        this.egitmen.isaretEt(this.hedef.x, this.hedef.z);
        ses.komut();
        this.dovusBaslat(this.hedef);
      }
      else this.arayuz.bildir("Önce bir yarene yaklaş ve ona bak");
    }
    GUC_TUSLARI.forEach((tus, sira) => {
      if (!girdi.basildiMi(tus)) return;
      if (!this.dovus) {
        this.arayuz.bildir("Güç için önce yoldaşını dövüşe sal (F)");
        return;
      }
      const sonuc = this.dovus.gucAt(sira);
      if (sonuc === "uzak") this.arayuz.bildir("Hedef çok uzakta");
      else if (sonuc === "atildi") this.egitmen.isaretEt(this.dovus.rakip.x, this.dovus.rakip.z);
      else if (sonuc === "bilinmiyor") {
        const esik = turunGucleri(this.dovus.bizim.tur)[sira]?.seviye;
        this.arayuz.bildir(`${this.dovus.bizim.ad} bu gücü ${esik}. seviyede öğrenecek`);
      }
    });
    if (girdi.basildiMi("KeyG")) this.destekCagir();
    if (girdi.basildiMi("KeyB")) this.destekleriGeriAl();
    if (girdi.basildiMi("KeyQ")) this.kristalAt();
    if (girdi.basildiMi("Tab")) this.siradakiniCagir();
    if (girdi.basildiMi("KeyH")) this.sifaVer(this.koleksiyon.yoldas?.no ?? 0);
    if (girdi.basildiMi("KeyC")) this.koleksiyonuAc();
    if (girdi.basildiMi("KeyT")) {
      const acik = !this.arayuz.taramaAcik;
      this.taramaAc(acik);
      ses.tik();
      if (acik) this.arayuz.bildir("Tablet açık: imleci bir yarenin üstüne getir");
    }
  }

  // -------------------------------------------------------------------------
  // Binek ve danışman
  // -------------------------------------------------------------------------

  /** Yarene biner ya da ondan iner. */
  private binmeTusu(): void {
    if (this.binicilik.binek) {
      this.binicilik.inmeyiIste();
      return;
    }
    if (this.denizcilik.binili) {
      this.arayuz.bildir("Önce karaya çık (E); sonra yarenine binersin");
      return;
    }
    if (this.dovus || this.atis || this.meydan) {
      this.arayuz.bildir("Dövüşürken yarenine binemezsin");
      return;
    }
    const yoldas = this.yoldas;
    if (!yoldas || this.buyuyenler.includes(yoldas)) {
      this.arayuz.bildir("Binmek için yoldaşın yanında olmalı");
      return;
    }
    if (!yoldas.binilebilir) {
      const baska = this.koleksiyon.yarenler.find(
        (birey) => dovusebilirMi(birey) && binilebilirMi(YAREN_TURLERI[birey.tur], kademe(birey.tur, birey.seviye).boy),
      );
      this.arayuz.bildir(
        baska
          ? `${yoldas.ad} seni taşıyacak kadar iri değil. ${yarenAdi(baska)} taşır: C ile yoldaş yap`
          : `${yoldas.ad} seni taşıyacak kadar iri değil; dev ya da iri bir uçan yaren yakala`,
      );
      return;
    }
    // Yolda yoldaş eğitmeni taşır; destekler kristallerine döner.
    if (this.koleksiyon.destekler.length > 0) {
      this.koleksiyon.destekleriGeriAl();
      this.destekleriEsle();
    }
    if (yoldas.tur.alfa) this.donustur(yoldas, true);
    if (this.binicilik.bin(yoldas)) {
      this.danisman.kapat();
      this.arayuz.bildir(
        yoldas.tur.yasam === "hava" ? `${yoldas.ad} sırtında! Boşluk ile yüksel, X ile alçal` : `${yoldas.ad} sırtında! Shift ile hızlan`,
      );
    }
  }

  /** Yakındaki yabanıl yareni danışmana inceletir; dövüşte, binekte ve tablet açıkken danışman çekilir. */
  private danismaniGuncelle(dt: number, oynaniyor: boolean): void {
    const hedef = this.hedef;
    const yoldas = this.koleksiyon.yoldas;
    const uygun =
      oynaniyor &&
      hedef !== null &&
      yoldas !== null &&
      !this.dovus &&
      !this.atis &&
      !this.meydan &&
      !this.binicilik.binek &&
      !this.arayuz.pencereAcik &&
      !this.arayuz.taramaAcik;
    if (!uygun || !hedef || !yoldas) {
      this.danisman.guncelle(dt, null, Infinity, [], []);
      return;
    }
    const uzaklik = Math.hypot(hedef.x - this.egitmen.x, hedef.z - this.egitmen.z) - hedef.yaricap;
    if (uzaklik < SELAM_MESAFESI) yarenSesi.selamla(hedef);
    this.danisman.guncelle(dt, hedef, uzaklik, [yoldas, ...this.koleksiyon.destekler], this.koleksiyon.yarenler);
  }

  /** Açık denizdeki bir adaya ilk varışta adını ve havasını söyler. */
  private adaKesfi(): void {
    const ada = adaBul(this.egitmen.x, this.egitmen.z);
    if (!ada || this.gorulenAdalar.has(ada.kimlik)) return;
    if (Math.hypot(this.egitmen.x - ada.x, this.egitmen.z - ada.z) > ada.r) return;
    this.gorulenAdalar.add(ada.kimlik);
    ses.odul();
    this.arayuz.bildir(`${ada.ad}: ${ada.tanitim}`);
  }

  /** Darbeyle havalanıp düşen yarenler yere çarpınca toz kaldırır; iri olan kamerayı da sarsar. */
  private inisleriGoster(): void {
    const izlenenler = new Set([this.yoldas, ...this.destekler, this.sonRakip, ...this.gidenler.map((giden) => giden.yaren)]);
    for (const yaren of izlenenler) {
      if (!yaren || yaren.inisHizi < SERT_INIS) continue;
      const zemin = yaren.model.kok.position.y;
      const siddet = Math.min(2.4, (yaren.inisHizi / 4) * Math.sqrt(yaren.boy));
      toz(this.sahne, yaren.x, zemin, yaren.z, Math.round(10 + siddet * 10), siddet);
      halka(this.sahne, yaren.x, zemin + 0.1, yaren.z, [0.86, 0.78, 0.62], yaren.yaricap + 0.4 + siddet * 0.5, 0.35);
      ses.konumda(yaren.x, yaren.z, () => ses.yereDusus(yaren.boy));
      if (yaren.boy > 1.6) this.kamera.sars(0.05 * siddet);
    }
  }

  /** Tableti açar ya da kapatır; açıkken eğitmen imlecin önünden çekilsin diye kamera omuz üstüne kayar. */
  private taramaAc(acik: boolean): void {
    this.arayuz.taramaAc(acik);
    this.kamera.yanKayma = acik ? TARAMA_KAYMASI : 0;
  }

  // -------------------------------------------------------------------------
  // Tabletle tarama
  // -------------------------------------------------------------------------

  /** Tablet açıkken ekranın ortasındaki imlecin altında kalan yareni bulur ve bilgilerini yazar. */
  private taramaGuncelle(): void {
    if (!this.arayuz.taramaAcik) return;
    const tuval = this.arayuz.tuval;
    const ortaX = tuval.clientWidth / 2;
    const ortaY = tuval.clientHeight / 2;
    const adaylar = [...this.yaban.yarenler];
    // Arena yarenleri yabanda sayılmaz; dövüşteki rakip de taranabilir.
    if (this.dovus && !adaylar.includes(this.dovus.rakip)) adaylar.push(this.dovus.rakip);
    let secilen: Yaren | null = null;
    let enYakin = NISAN_YARICAPI;
    for (const yaren of adaylar) {
      if (!yaren.etkin) continue;
      if (Math.hypot(yaren.x - this.egitmen.x, yaren.z - this.egitmen.z) - yaren.yaricap > TARAMA_MENZILI) continue;
      const orta = yaren.govdeOrtasi;
      const nokta = this.ekranaCevir(orta.x, orta.y, orta.z);
      if (!nokta) continue;
      // İri ya da yakın yarenin gövdesinin herhangi bir yeri imlecin altındaysa yeter.
      const tepe = this.ekranaCevir(orta.x, orta.y + yaren.gorunum.boy * yaren.olcek * 0.5, orta.z);
      const govdeYaricapi = tepe ? Math.abs(tepe.y - nokta.y) : 0;
      const uzaklik = Math.max(0, Math.hypot(nokta.x - ortaX, nokta.y - ortaY) - govdeYaricapi);
      // Eşitlikte öndeki yaren seçilsin diye mesafe küçük bir ağırlıkla katılır.
      const puan = uzaklik + Math.hypot(yaren.x - this.egitmen.x, yaren.z - this.egitmen.z) * 0.02;
      if (uzaklik < NISAN_YARICAPI && puan < enYakin) {
        enYakin = puan;
        secilen = yaren;
      }
    }
    this.arayuz.taramaYaz(secilen ? this.taramaBilgisi(secilen) : null);
  }

  private taramaBilgisi(yaren: Yaren): TaramaBilgisi {
    const birey = yaren.birey;
    const tur = yaren.tur;
    const element = ELEMENTLER[tur.element];
    const deger = ozellikler(birey.tur, birey.seviye);
    const carpan = yaren.alfaCarpani;
    const saldiri = deger.saldiri * carpan.saldiri;
    const savunma = deger.savunma * carpan.savunma;
    const yoldas = this.koleksiyon.yoldas;
    const fark = yoldas ? birey.seviye - yoldas.seviye : 0;
    const notlar: string[] = [];
    if (tur.alfa) {
      notlar.push(
        yaren.donusmus
          ? `Alfa · ${yarenAdi(birey)} dönüştü; dövüş bitince küçülür`
          : `Alfa yaren · küçük görünür, dövüşte dönüşür: ${tur.alfa.ad}`,
      );
    }
    notlar.push(
      this.koleksiyon.yarenler.some((sahip) => sahip.tur === birey.tur)
        ? "Bu türden koleksiyonunda var"
        : "Bu tür koleksiyonunda yok",
    );
    return {
      ad: yaren.ad,
      seviye: birey.seviye,
      fark: yoldas ? seviyeFarkiYazisi(birey.seviye, yoldas.seviye) : "",
      farkYonu: fark >= 2 ? 1 : fark <= -2 ? -1 : 0,
      element: `${element.ad} (${element.tanim})`,
      elementRengi: element.renk,
      gucPuani: Math.round(deger.can / 4 + saldiri * 2 + savunma * 2 + deger.hiz),
      can: `${Math.ceil(birey.can)} / ${deger.can}`,
      degerler: `${Math.round(saldiri)} · ${Math.round(savunma)} · ${Math.round(deger.hiz)}`,
      huy: `${MIZAC_ADI[tur.mizac]} · ${YASAM_ADI[tur.yasam ?? "kara"]}`,
      gucler: turunGucleri(tur).map((guc, sira) => ({
        ad: (sira === 0 ? yaren.gucAdi : guc.ad) + (guc.adet && guc.adet > 1 ? ` ×${guc.adet}` : ""),
        guc: Math.round(guc.guc * gucCarpani(birey, sira) * carpan.saldiri),
        not: guc.seviye !== undefined && guc.seviye > birey.seviye ? `Sv ${guc.seviye}'de öğrenir` : "",
      })),
      not: notlar.join(" · "),
    };
  }

  // -------------------------------------------------------------------------
  // Alfa dönüşümü
  // -------------------------------------------------------------------------

  /** Dövüşteki alfa yarenleri dövüş biçimine sokar, dövüşten çıkanları küçük haline döndürür. */
  private alfalariEsle(): void {
    const dovus = this.dovus && !this.dovus.bitti ? this.dovus : null;
    for (const yaren of [this.yoldas, ...this.destekler]) {
      if (yaren?.tur.alfa) this.donustur(yaren, yaren === this.binicilik.binek || (dovus !== null && dovus.ayaktakiler.includes(yaren)));
    }
    const rakip = dovus?.rakip ?? null;
    const onceki = this.donusenYabanil;
    if (onceki && onceki !== rakip) {
      // Dövüş yarıda kaldıysa yabanıl alfa küçülüp yoluna gider; bayıldıysa olduğu gibi kalır.
      if (!onceki.baygin && this.yaban.yarenler.includes(onceki)) this.donustur(onceki, false);
      this.donusenYabanil = null;
    }
    if (rakip?.tur.alfa && !rakip.baygin) {
      this.donustur(rakip, true);
      this.donusenYabanil = rakip;
    }
  }

  private donustur(yaren: Yaren, acik: boolean): void {
    const kucukAd = yarenAdi(yaren.birey);
    if (!yaren.donustur(acik)) return;
    const orta = yaren.govdeOrtasi;
    const zemin = yaren.model.kok.position.y;
    const renk = hexRenk(ELEMENTLER[yaren.tur.element].renk);
    if (acik) {
      patlama(this.sahne, orta.x, orta.y, orta.z, [1, 0.9, 0.5], 60, 1.8);
      kivilcim(this.sahne, orta.x, orta.y, orta.z, renk, 50, 1.6);
      halka(this.sahne, orta.x, zemin + 0.15, orta.z, renk, 2.2 + yaren.yaricap * 1.6, 0.6);
      halka(this.sahne, orta.x, zemin + 0.15, orta.z, [1, 0.9, 0.5], 1.2 + yaren.yaricap, 0.4);
      ses.evrim();
      this.kamera.sars(0.3);
      this.arayuz.parla("beyaz");
      this.arayuz.bildir(`${kucukAd} dönüştü: ${yaren.ad}!`);
    } else {
      patlama(this.sahne, orta.x, orta.y, orta.z, renk, 24, 1);
      ses.belirme();
    }
  }

  /** Koleksiyon ve konuşma pencereleri açıkken basılan tuşlar. */
  private pencereTuslari(dt: number): void {
    const girdi = this.girdi;
    if (this.koleksiyon.sayi > 0) this.arayuz.etkilesimGoster(null);
    if (this.arayuz.koleksiyonAcik) {
      if (girdi.basildiMi("KeyC") || girdi.basildiMi("Escape")) {
        this.arayuz.koleksiyonKapat();
        this.girdi.kilitIste();
        return;
      }
      SAYI_TUSLARI.forEach((tus, sira) => {
        const birey = this.koleksiyon.yarenler[sira];
        if (birey && girdi.basildiMi(tus)) this.yoldasDegistir(birey.no);
      });
      this.pencereSayaci -= dt;
      if (this.pencereSayaci <= 0) this.koleksiyonuYenile();
    } else if (this.arayuz.konusmaAcik) {
      if (girdi.basildiMi("Enter") || girdi.basildiMi("NumpadEnter")) this.arayuz.konusmayiKapat(true);
      else if (girdi.basildiMi("Escape")) this.arayuz.konusmayiKapat(false);
    }
  }

  // -------------------------------------------------------------------------
  // Hedef
  // -------------------------------------------------------------------------

  private hedefSec(): void {
    // Dövüşte ve arenada hedef rakiptir; arenadayken çitin dışındaki yarenler hedef alınmaz.
    if (this.dovus || this.meydan) {
      this.hedef = this.dovus?.rakip ?? null;
      return;
    }
    if (this.atis) return;

    const ileri = this.kamera.ileri();
    const bakis = Math.atan2(ileri.x, ileri.z);
    let secilen: Yaren | null = null;
    let enIyi = Infinity;
    for (const yaren of this.yaban.yarenler) {
      if (!yaren.etkin || yaren.baygin) continue;
      const dx = yaren.x - this.egitmen.x;
      const dz = yaren.z - this.egitmen.z;
      // İri yarenin kenarına olan uzaklık sayılır; yoksa dibindeki dev hedef alınamazdı.
      const uzaklik = Math.max(0, Math.hypot(dx, dz) - yaren.yaricap);
      if (uzaklik > HEDEF_MENZILI) continue;
      const binek = this.binicilik.binek;
      if (binek && Math.abs(yaren.govdeOrtasi.y - binek.govdeOrtasi.y) > BINEK_HEDEF_YUKSEKLIGI) continue;
      let aci = Math.abs(Math.atan2(dx, dz) - bakis) % (Math.PI * 2);
      if (aci > Math.PI) aci = Math.PI * 2 - aci;
      if (aci > HEDEF_ACISI && !(uzaklik < YAKIN_HEDEF && aci < 1.7)) continue;
      // Seçili hedef, biraz daha iyi bir aday çıktı diye hemen bırakılmaz.
      const puan = aci * 14 + uzaklik - (yaren === this.hedef ? 2.5 : 0);
      if (puan < enIyi) {
        enIyi = puan;
        secilen = yaren;
      }
    }
    this.hedef = secilen;
  }

  private isaretGuncelle(): void {
    const hedef = this.hedef;
    const goster = hedef !== null && hedef.etkin && hedef.buyukluk > 0.5;
    if (this.isaret.isEnabled() !== goster) this.isaret.setEnabled(goster);
    if (!goster || !hedef) return;
    const tepe = hedef.model.kok.position.y + hedef.gorunum.boy * hedef.olcek;
    this.isaret.position.set(hedef.x, tepe + 0.42 + Math.sin(this.zaman * 4) * 0.06, hedef.z);
    this.isaret.rotation.y = this.zaman * 2.2;
  }

  // -------------------------------------------------------------------------
  // Dövüş
  // -------------------------------------------------------------------------

  /** Yoldaş şu anda dövüşe girebilir mi; giremiyorsa nedenini bildirir. */
  private yoldasHazirMi(): Yaren | null {
    const birey = this.koleksiyon.yoldas;
    if (this.yoldas && dovusebilirMi(this.yoldas.birey)) return this.yoldas;
    if (birey && !dovusebilirMi(birey)) {
      const baska = this.koleksiyon.siradaki();
      this.arayuz.bildir(
        baska
          ? `${yarenAdi(birey)} dinleniyor. Tab ile ${yarenAdi(baska)} gelsin`
          : `${yarenAdi(birey)} dinleniyor; biraz bekle`,
      );
    }
    return null;
  }

  /**
   * Yoldaşı verilen yarenle dövüşe sokar.
   * @param mesaj Gösterilecek bildirim; verilmezse kimin kiminle dövüştüğü yazılır.
   */
  private dovusBaslat(rakip: Yaren, mesaj?: string): void {
    if (this.dovus || this.atis) return;
    const yoldas = this.yoldasHazirMi();
    if (!yoldas) return;
    if (this.denizcilik.binili && (yoldas.tur.yasam ?? "kara") === "kara") {
      this.arayuz.bildir(`${yoldas.ad} denizde dövüşemez; yüzen ya da uçan bir yaren çağır (Tab)`);
      return;
    }
    if (this.binicilik.binek) {
      if (this.binicilik.binek.irtifaYuksekligi > INIS_IRTIFASI) {
        this.arayuz.bildir("Dövüşmek için önce alçalıp in (R)");
        return;
      }
      if (!this.binicilik.in()) return;
    }
    this.danisman.kapat();
    // Geride kalmış yoldaş önce eğitmenin yanına gelir; yoksa dövüş "çok uzaklaştın" diye hemen kesilir.
    if (Math.hypot(yoldas.x - this.egitmen.x, yoldas.z - this.egitmen.z) > YOLDAS_YAKINLIGI) {
      const yer = this.dunya.engeller.cozumle(this.egitmen.x + 1, this.egitmen.z + 0.6, yoldas.yaricap);
      yoldas.isinla(yer.x, yer.z);
    }
    this.yaban.urkut(rakip, this.egitmen);
    this.yaban.mesgulYap(rakip, true);
    const girenler = this.dovuseGirenler();
    this.dovus = new Dovus(this.sahne, this.dunya, girenler, rakip);
    this.hedef = rakip;
    this.sonRakip = rakip;
    // İki yaren dövüşe kükreyerek girer; önce rakip, ardından bizimki.
    rakip.model.hamleYap("kukre", rakip.boy);
    ses.konumda(rakip.x, rakip.z, () => ses.kukreme(rakip.boy, "meydan"));
    yarenSesi.seslen(rakip, "meydan", 0.45);
    yarenSesi.seslen(yoldas, "meydan", 2);
    const yanindakiler = girenler.length > 1 ? ` ve ${girenler.length - 1} desteği` : "";
    this.arayuz.bildir(mesaj ?? `${yoldas.ad}${yanindakiler}, ${rakip.ad} ile dövüşüyor!`);
  }

  /** Dövüşe girecek yarenler: yoldaş ve ayaktaki destekleri. Arenada yalnızca yoldaş dövüşür. */
  private dovuseGirenler(): Yaren[] {
    const yoldas = this.yoldas;
    if (!yoldas) return [];
    if (this.meydan) return [yoldas];
    return [yoldas, ...this.destekler.filter((destek) => dovusebilirMi(destek.birey))];
  }

  /** Sahadaki yarenler değişince süren dövüşü yeni kadroyla sürdürür. */
  private dovusuYenile(): void {
    const dovus = this.dovus;
    if (!dovus) return;
    const rakip = dovus.rakip;
    dovus.kes();
    this.dovus = null;
    const girenler = this.dovuseGirenler();
    if (rakip.baygin || girenler.length === 0) {
      this.yaban.mesgulYap(rakip, false);
      for (const yaren of dovus.ayaktakiler) if (yaren === this.yoldas || this.destekler.includes(yaren)) yaren.takibeDon();
      return;
    }
    // Dövüşten çıkan destek yeniden eğitmenin peşine takılır.
    for (const yaren of dovus.ayaktakiler) if (!girenler.includes(yaren) && this.destekler.includes(yaren)) yaren.takibeDon();
    this.dovus = new Dovus(this.sahne, this.dunya, girenler, rakip);
  }

  /** Yırtıcı yaren yaklaşan oyuncunun yoldaşına kendiliğinden saldırır. */
  private saldirganiKarsila(): void {
    const saldirgan = this.yaban.saldirganAl();
    if (!saldirgan || this.dovus || this.atis || this.meydan || this.saldiriMolasi > 0) return;
    // Koca bir bineğin üstündeyken yırtıcılar yaklaşmaya çekinir.
    if (this.binicilik.binek || this.denizcilik.binili) return;
    if (!this.yoldas || !dovusebilirMi(this.yoldas.birey)) return;
    this.dovusBaslat(saldirgan, `${saldirgan.ad} saldırıyor!`);
  }

  private dovusGuncelle(dt: number): void {
    const dovus = this.dovus;
    if (!dovus) return;
    dovus.duraklatildi = this.atis !== null;
    dovus.guncelle(dt);
    for (const an of dovus.anlar.splice(0)) {
      if (an.tur === "siyrilma") {
        const orta = an.yaren.govdeOrtasi;
        const nokta = this.ekranaCevir(orta.x, orta.y + an.yaren.boy * 0.5, orta.z);
        if (nokta) this.arayuz.sayiGoster(nokta.x, nokta.y, "sıyrıldı!", "zayif");
      } else if (this.yonetmen.an(an) && an.tur === "toplama") {
        this.arayuz.sinema(3.2);
      }
    }
    for (const olay of dovus.olaylar.splice(0)) {
      this.hasarGoster(olay);
      this.darbeyiHissettir(olay, olay.bize ? dovus.rakip : dovus.bizim);
      if (olay.bayiltti && olay.bize) this.bizimkiBayildi(olay.hedef, dovus);
    }
    if (dovus.bitti) {
      this.dovusBitti(dovus);
    } else if (Math.hypot(dovus.bizim.x - this.egitmen.x, dovus.bizim.z - this.egitmen.z) > AYRILMA_MESAFESI) {
      this.geriCagir("çok uzaklaştın");
    }
  }

  /** Yoldaşın izleyeceği nokta: ufaklar eğitmenin ardından, iriler yanından yürür. */
  private yoldasinLideri(): { x: number; z: number } {
    if (this.denizcilik.binili) return this.denizcilik.yanYeri;
    const { yoldas, egitmen } = this;
    if (!yoldas || !yanindaYurur(yoldas.boy, yoldas.yaricap)) return egitmen;
    const yer = yoldasYeri(this.yoldasYani, egitmen, this.kamera.sapma, yoldas);
    // Yanı ağaç, duvar ya da kayayla kapalıysa eğitmenin geçtiği yoldan gelir.
    return this.dunya.engeller.parcaKesiyorMu(egitmen.x, egitmen.z, yer.x, yer.z) ? egitmen : yer;
  }

  /** Dövüşenleri kameraya bildirir; dövüş bitince sahne bir süre daha düşende kalır, sonra kamera oyuncuya döner. */
  private kadrajiAyarla(): void {
    const dovus = this.dovus;
    if (!dovus) {
      this.yaban.dovusAlani = null;
      if (!this.kamera.cekimde) this.kamera.dovusKadraji = null;
      return;
    }
    const { bizim, rakip } = dovus;
    const bizimki = bizim.kadrajGovdesi;
    const onunki = rakip.kadrajGovdesi;
    const { arazi, engeller } = this.dunya;
    const egitmen = this.egitmen;
    this.kamera.dovusKadraji = {
      govdeler: [bizimki, onunki],
      donebilir: egitmen.hiz < 0.5,
      engelli: (x, y, z) => {
        let engel = engeller.carpiyorMu(x, z, 1) ? 0.5 : 0;
        for (const govde of [bizimki, onunki]) {
          // Görüş çizgisi gövdenin kenarında biter; yarenin dibindeki kaya engel sayılmaz.
          const ara = Math.hypot(x - govde.x, z - govde.z);
          const uc = Math.min(0.9, (govde.en + 0.3) / Math.max(0.1, ara));
          const gx = govde.x + (x - govde.x) * uc;
          const gz = govde.z + (z - govde.z) * uc;
          if (engeller.parcaKesiyorMu(x, z, gx, gz)) engel += 0.4;
          if (parcayaUzaklik(egitmen.x, egitmen.z, x, z, gx, gz) < 0.9) engel += 0.25;
          for (const t of [0.2, 0.4, 0.6, 0.8, 1]) {
            if (arazi.yukseklik(gx + (x - gx) * t, gz + (z - gz) * t) + 0.25 > govde.y + (y - govde.y) * t) {
              engel += 0.4;
              break;
            }
          }
        }
        return Math.min(1, engel);
      },
    };
    const iri = Math.max(bizim.boy, rakip.boy, bizim.yaricap * 2, rakip.yaricap * 2);
    this.yaban.dovusAlani = { x: (bizimki.x + onunki.x) / 2, z: (bizimki.z + onunki.z) / 2, r: 6.5 + iri };
  }

  private dovusBitti(dovus: Dovus): void {
    const { bizim, rakip } = dovus;
    this.dovus = null;
    this.saldiriMolasi = SALDIRI_MOLASI;
    if (this.meydan) {
      this.meydanDovusuBitti(dovus);
      return;
    }
    if (dovus.kazandik) {
      const kazanc = this.kazananlaraDeneyim(dovus, "kazandi");
      yarenSesi.seslen(bizim, "sevinc", 2.4);
      const oz = rakip.tur.mizac === "dev" ? DEV_OZU : YABANIL_OZU;
      this.koleksiyon.odulAl({ oz });
      this.yaban.cikar(rakip, false);
      this.hedef = null;
      this.arayuz.bildir(`${rakip.ad} bayıldı. ${kazanc} · +${oz} Güç Özü`);
    } else {
      // Bayılan yarenler dinlenmeye çekildi; yenilmek de biraz deneyim kazandırır.
      this.yaban.mesgulYap(rakip, false);
      const baska = this.koleksiyon.siradaki();
      this.arayuz.bildir(
        baska
          ? `${bizim.ad} bayıldı! Tab ile ${yarenAdi(baska)} gelsin`
          : `${bizim.ad} bayıldı ve dinlenmeye çekildi`,
      );
    }
  }

  /** Dövüşü ayakta bitiren yarenlere deneyim verir, onları eğitmenin peşine takar; yoldaşın kazancını döndürür. */
  private kazananlaraDeneyim(dovus: Dovus, sonuc: "kazandi" | "yakaladi"): string {
    const ayaktakiler = dovus.ayaktakiler;
    const pay = ayaktakiler.length > 1 ? ORTAK_DENEYIM_PAYI : 1;
    const deneyim = Math.round(dovusDeneyimi(dovus.rakip.birey.seviye, sonuc) * pay);
    let ozet = "";
    for (const yaren of ayaktakiler) {
      const kazanc = this.deneyimVer(yaren.birey, deneyim);
      // Seviye atlayanın haberi, yalnızca deneyim kazananın haberinden önce gelir.
      if (yaren === dovus.bizim || (!ozet.includes("seviye") && !ozet.includes("evrildi") && /seviye|evrildi/.test(kazanc))) {
        ozet = kazanc;
      }
      yaren.takibeDon();
    }
    return ozet;
  }

  /** Oyuncunun yarenlerinden biri dövüşte bayıldı: dinlenmeye çekilir, yoldaşsa yönetim sıradaki desteğe geçer. */
  private bizimkiBayildi(yaren: Yaren, dovus: Dovus): void {
    this.deneyimVer(yaren.birey, dovusDeneyimi(dovus.rakip.birey.seviye, "kaybetti"));
    const destekSirasi = this.destekler.indexOf(yaren);
    if (destekSirasi >= 0) {
      this.destekler.splice(destekSirasi, 1);
      this.koleksiyon.destekGeriAl(yaren.birey.no);
      this.yareniGonder(yaren, BAYGIN_KALMA);
      if (!dovus.bitti) this.arayuz.bildir(`${yaren.ad} bayıldı ve dinlenmeye çekildi`);
      return;
    }
    if (yaren !== this.yoldas) return;
    this.yoldas = null;
    this.yareniGonder(yaren, BAYGIN_KALMA);
    const yeni = dovus.bitti ? null : dovus.bizim;
    const yeniSirasi = yeni ? this.destekler.indexOf(yeni) : -1;
    if (yeni && yeniSirasi >= 0 && this.koleksiyon.yoldasYap(yeni.birey.no)) {
      this.destekler.splice(yeniSirasi, 1);
      this.yoldas = yeni;
      this.arayuz.bildir(`${yaren.ad} bayıldı! Komut artık ${yeni.ad}'de`);
    }
  }

  /** Dövüşü keser, yoldaşı geri çağırır. */
  private geriCagir(neden: string): void {
    const dovus = this.dovus;
    if (!dovus) return;
    if (this.meydan) {
      this.meydandanCik(`${this.meydan.sahne.arena.ad}: meydan okumadan çekildin`);
      return;
    }
    dovus.kes();
    this.dovus = null;
    this.kamera.cekimiKes();
    this.saldiriMolasi = SALDIRI_MOLASI;
    this.yaban.mesgulYap(dovus.rakip, false);
    for (const yaren of dovus.ayaktakiler) yaren.takibeDon();
    this.arayuz.bildir(`${dovus.bizim.ad} geri döndü: ${neden}`);
  }

  // -------------------------------------------------------------------------
  // Obalar ve arenalar
  // -------------------------------------------------------------------------

  /** Oyuncu bir obada ya da Usta Ocağı'nın yanında mı; buralarda yarenler çabuk dinlenir. */
  private ocakBasinda(): boolean {
    const { x, z } = this.egitmen;
    return obadaMi(x, z) || Math.hypot(x - BASLANGIC.x, z - BASLANGIC.z) < OCAK_YARICAPI;
  }

  /** Yakındaki kişi için "E" ipucunu gösterir; basılınca onunla konuşur. */
  private kisilerleKonus(): void {
    // Yoldaş seçilene kadar "E", Usta Ocağı'ndaki tanışma içindir.
    if (this.koleksiyon.sayi === 0) return;
    const mesgul =
      this.dovus !== null || this.atis !== null || this.meydan !== null || this.binicilik.binek !== null;
    const yakin = mesgul || this.denizcilik.binili ? null : this.halk.yakindaki(this.egitmen);
    const isler = mesgul || yakin ? null : this.denizcilik.etkilesim();
    this.arayuz.etkilesimGoster(yakin ? `${yakin.kisi.ad} ile konuş` : (isler?.metin ?? null));
    if (!this.girdi.basildiMi("KeyE")) return;
    if (!yakin) {
      isler?.yap();
      return;
    }

    // Pencere açıkken düğmelere tıklanabilsin diye fare serbest bırakılır.
    if (this.girdi.kilitli) document.exitPointerLock();
    this.arayuz.etkilesimGoster(null);
    if (yakin.tur === "sakin") this.sakinleKonus(yakin.sakin);
    else this.bekciyleKonus(yakin.sahne);
  }

  /** Ev sahibi ilk karşılaşmada armağanını verir, sonrakilerde öğüt verir. */
  private sakinleKonus(sakin: ObaSakini): void {
    const { oba } = sakin;
    const kisi = oba.evSahibi;
    const ilk = !sakin.hediyeVerildi;
    const satirlar: Array<readonly [string, string]> = [["Ocak başı", "Obada yarenlerin daha çabuk dinlenir"]];
    if (ilk) {
      sakin.hediyeVerildi = true;
      this.koleksiyon.odulAl(kisi.hediye);
      ses.odul();
      satirlar.unshift(["Armağan", odulYazisi(kisi.hediye)]);
    }
    this.arayuz.konusmaAc(
      { ust: oba.ad, baslik: kisi.ad, metin: ilk ? kisi.selam : kisi.ipucu, satirlar, onay: null },
      { kapat: () => this.girdi.kilitIste() },
    );
  }

  /** Bekçi arenanın şartını, rakiplerini ve ödülünü söyler; şart tutuyorsa meydan okunabilir. */
  private bekciyleKonus(sahne: ArenaSahnesi): void {
    const { arena } = sahne;
    const durum = girisDurumu(arena.gerekenYaren, this.koleksiyon.sayi, this.koleksiyon.dovusebilenSayisi);
    let metin = arena.bekci.selam;
    if (durum.neden === "yarenAz") {
      metin = `Meydana çıkmak için ${arena.gerekenYaren} yarenin olmalı. ${durum.eksik} yaren daha yakala, sonra gel.`;
    } else if (durum.neden === "dovusecekYok") {
      metin = "Yarenlerinin hepsi yorgun. Dinlensinler, sonra gel.";
    } else if (sahne.kazanma > 0) {
      metin = "Yine mi sen? Yarenlerim dinlendi; bir daha deneyebilirsin.";
    }
    this.arayuz.konusmaAc(
      {
        ust: arena.ad,
        baslik: arena.bekci.ad,
        metin,
        satirlar: [
          ["Giriş şartı", `${arena.gerekenYaren} yaren (sende ${this.koleksiyon.sayi})`],
          ["Rakipler", arena.kadro.map((uye) => `${yarenAdi(uye)} Sv ${uye.seviye}`).join(" · ")],
          ["Ödül", odulYazisi(arenaOdulu(arena, sahne.kazanma))],
        ],
        onay: durum.girebilir ? "Meydan oku" : null,
      },
      {
        onay: () => {
          this.girdi.kilitIste();
          this.meydanBaslat(sahne);
        },
        kapat: () => this.girdi.kilitIste(),
      },
    );
  }

  private meydanBaslat(sahne: ArenaSahnesi): void {
    const { arena } = sahne;
    this.halk.kadroyuTopla(sahne);
    // Arenada bire bir dövüşülür; destekler kristallerine döner.
    if (this.destekler.length > 0) {
      this.koleksiyon.destekleriGeriAl();
      this.destekleriEsle();
    }
    this.meydan = { sahne, sira: 0, ara: 1.2 };
    this.yoldasiMeydanaAl();
    this.arayuz.bildir(`${arena.ad}: ilk rakip ${sahne.kadro[0]!.ad}!`);
  }

  /** Yoldaş çitin dışında kaldıysa eğitmenin yanına, meydanın içine gelir. */
  private yoldasiMeydanaAl(): void {
    const meydan = this.meydan;
    const yoldas = this.yoldas;
    if (!meydan || !yoldas) return;
    const { arena } = meydan.sahne;
    if (Math.hypot(yoldas.x - arena.x, yoldas.z - arena.z) < ARENA_YARICAPI - 1) return;
    const dx = arena.x - this.egitmen.x;
    const dz = arena.z - this.egitmen.z;
    const boy = Math.hypot(dx, dz) || 1;
    yoldas.isinla(this.egitmen.x + (dx / boy) * 1.4, this.egitmen.z + (dz / boy) * 1.4);
  }

  /** Meydan okuma sürerken sıradaki dövüşü başlatır; eğitmen uzaklaşırsa meydan okumayı bitirir. */
  private meydanGuncelle(dt: number): void {
    const meydan = this.meydan;
    if (!meydan) return;
    const { arena } = meydan.sahne;
    if (Math.hypot(this.egitmen.x - arena.x, this.egitmen.z - arena.z) > ARENA_YARICAPI + ARENADAN_AYRILMA) {
      this.meydandanCik(`${arena.ad}: arenadan ayrıldın, meydan okuma bitti`);
      return;
    }
    if (this.dovus || this.atis) return;
    meydan.ara -= dt;
    if (meydan.ara > 0) return;

    const yoldas = this.yoldas;
    if (yoldas && dovusebilirMi(yoldas.birey)) {
      // Yeni çağrılan yoldaş büyümesini bitirince dövüşe girer.
      if (this.buyuyenler.includes(yoldas)) return;
      this.yoldasiMeydanaAl();
      this.dovusBaslat(meydan.sahne.kadro[meydan.sira]!);
    } else if (this.gidenler.length === 0 && this.koleksiyon.dovusebilenSayisi === 0) {
      ses.yenilgi();
      this.meydandanCik(`${arena.ad}: yarenlerin tükendi. Dinlenip yeniden dene`);
    }
  }

  private meydanDovusuBitti(dovus: Dovus): void {
    const meydan = this.meydan;
    if (!meydan) return;
    const { bizim, rakip } = dovus;
    const { arena, kadro } = meydan.sahne;
    const kazandi = dovus.kazandik === true;
    // Yenilen yoldaşın deneyimi bayıldığı anda verildi.
    const kazanc = kazandi ? this.deneyimVer(bizim.birey, dovusDeneyimi(rakip.birey.seviye, "kazandi")) : "";
    this.hedef = null;
    meydan.ara = DOVUS_ARASI;
    if (kazandi) {
      bizim.takibeDon();
      meydan.sira += 1;
    }

    const durum = meydanDurumu(kazandi, kadro.length - meydan.sira, this.koleksiyon.dovusebilenSayisi);
    if (durum === "siradaki") {
      this.arayuz.bildir(`${rakip.ad} yenildi. Sıradaki rakip: ${kadro[meydan.sira]!.ad}`);
    } else if (durum === "kazanildi") {
      const odul = arenaOdulu(arena, meydan.sahne.kazanma);
      this.koleksiyon.odulAl(odul);
      meydan.sahne.kazanma += 1;
      meydan.sahne.toparlanma = KADRO_TOPARLANMASI * 2;
      this.meydan = null;
      const orta = bizim.govdeOrtasi;
      patlama(this.sahne, orta.x, orta.y + 0.6, orta.z, [1, 0.86, 0.35], 60, 1.6);
      kivilcim(this.sahne, orta.x, orta.y + 0.6, orta.z, [1, 0.95, 0.6], 60, 1.3);
      ses.zafer();
      this.arayuz.bildir(`${arena.ad} senin! Ödül: ${odulYazisi(odul)}. ${kazanc}`);
    } else if (durum === "yarenBekleniyor") {
      const baska = this.koleksiyon.siradaki();
      this.arayuz.bildir(`${bizim.ad} bayıldı! Tab ile ${baska ? yarenAdi(baska) : "sıradaki yaren"} gelsin`);
    } else {
      ses.yenilgi();
      this.meydandanCik(`${arena.ad}: yarenlerin tükendi. Dinlenip yeniden dene`);
    }
  }

  /** Meydan okumayı kazanmadan bitirir; arena yarenleri toparlanır. */
  private meydandanCik(mesaj: string): void {
    const meydan = this.meydan;
    if (!meydan) return;
    this.meydan = null;
    const dovus = this.dovus;
    if (dovus) {
      dovus.kes();
      this.dovus = null;
      for (const yaren of dovus.ayaktakiler) yaren.takibeDon();
    }
    this.hedef = null;
    this.saldiriMolasi = SALDIRI_MOLASI;
    meydan.sahne.toparlanma = KADRO_TOPARLANMASI;
    this.arayuz.bildir(mesaj);
  }

  /** Görev satırı: oyuncuyu sıradaki arenaya, yareni yetmiyorsa yakalamaya yönlendirir. */
  private gorevMetni(): string {
    const siradaki = this.halk.siradakiArena();
    if (!siradaki) {
      return this.gorulenAdalar.size < ADALAR.length
        ? `Bütün arenalar senin! Sal yap ya da bir yarene bin (R), açık denizdeki adaları bul: ${this.gorulenAdalar.size}/${ADALAR.length}`
        : "Bütün arenaları kazandın, bütün adaları gördün! Koleksiyonunu tamamla";
    }
    const { arena } = siradaki;
    if (this.meydan) return `${this.meydan.sahne.arena.ad}: rakiplerin hepsini yen`;
    const eksik = arena.gerekenYaren - this.koleksiyon.sayi;
    if (eksik > 0) {
      return this.koleksiyon.kristal > 0
        ? `${arena.ad} için ${eksik} yaren daha yakala: önce zayıflat (F), sonra kristal at (Q)`
        : `${arena.ad} için ${eksik} yaren daha gerek: obalardan ya da arenalardan Yuva Kristali kazan`;
    }
    const dx = arena.x - this.egitmen.x;
    const dz = arena.z - this.egitmen.z;
    const uzaklik = Math.hypot(dx, dz);
    if (uzaklik < ARENA_YARICAPI + 4) return `${arena.ad}: bekçiyle konuş ve meydan oku`;
    const aci = Math.atan2(dx, dz) - this.kamera.sapma;
    const dilim = ((Math.round(aci / (Math.PI / 4)) % 8) + 8) % 8;
    return `${arena.ad}'nda meydan oku  ${YON_OKLARI[dilim]} ${Math.round(uzaklik / 5) * 5} m`;
  }

  /** Yarene deneyim verir; bildirimde gösterilecek kısa özeti döndürür. */
  private deneyimVer(birey: YarenBireyi, miktar: number): string {
    const ad = yarenAdi(birey);
    const oncekiKademe = kademeSirasi(birey.tur, birey.seviye);
    const atlanan = deneyimEkle(birey, miktar);
    if (atlanan === 0) return `${ad} +${miktar} deneyim`;
    const evrildi = kademeSirasi(birey.tur, birey.seviye) > oncekiKademe;
    const sahadaki = [this.yoldas, ...this.destekler].find((yaren) => yaren?.birey === birey);
    if (sahadaki) {
      // Evrilen yaren ışıklar içinde büyür; boyunu yaren kendi ağır ağır alır.
      const orta = sahadaki.govdeOrtasi;
      const zemin = sahadaki.model.kok.position.y;
      if (evrildi) {
        patlama(this.sahne, orta.x, orta.y + 0.4, orta.z, [0.62, 0.95, 1], 110, 2.2);
        kivilcim(this.sahne, orta.x, orta.y + 0.4, orta.z, [0.8, 1, 1], 70, 1.4);
        halka(this.sahne, orta.x, zemin + 0.15, orta.z, [0.62, 0.95, 1], 3.2, 0.9);
        halka(this.sahne, orta.x, zemin + 0.6, orta.z, [1, 1, 1], 2.2, 0.7);
        akis.agirCekim(0.35, 0.9);
        this.kamera.vurgula(orta.x, orta.y, orta.z, 2.2);
        this.arayuz.sinema(2.4);
        this.arayuz.parla("beyaz");
      } else {
        halka(this.sahne, orta.x, zemin + 0.15, orta.z, [1, 0.86, 0.35], 1.6, 0.5);
      }
      patlama(this.sahne, orta.x, orta.y + 0.3, orta.z, [1, 0.86, 0.35], 40, 1.3);
    }
    if (evrildi) ses.evrim();
    else ses.seviye();
    if (evrildi && sahadaki) yarenSesi.seslen(sahadaki, "sevinc", 1.6);
    if (evrildi) return `${ad} evrildi: artık ${yarenAdi(birey)}! Boyu büyüdü, gücü arttı`;
    // Yeni öğrenilen güç de haber verilir.
    const yeniGuc = turunGucleri(YAREN_TURLERI[birey.tur]).find(
      (guc) => guc.seviye !== undefined && guc.seviye <= birey.seviye && guc.seviye > birey.seviye - atlanan,
    );
    if (yeniGuc) return `${ad} ${birey.seviye}. seviyeye çıktı ve ${yeniGuc.ad} gücünü öğrendi!`;
    return `${ad} ${birey.seviye}. seviyeye çıktı!`;
  }

  /** Darbenin ağırlığı: kamera sarsılır, güçlü darbelerde zaman ağırlaşır, ekran parlar. */
  private darbeyiHissettir(olay: HasarOlayi, saldiran: Yaren): void {
    const bize = olay.bize;
    const etkili = olay.carpan > 1;
    if (olay.bayiltti) {
      // Dövüşü bitiren darbe: uzun ağır çekim, kamera bayılan yarenin çevresinde döner.
      this.yonetmen.bayilma(olay.hedef, saldiran, olay.agir);
      this.kamera.sars(olay.gucle ? 0.4 : 0.22);
      this.arayuz.sinema(2.1);
      this.arayuz.parla(bize ? "kirmizi" : "beyaz");
    } else if (this.yonetmen.carpma(olay, saldiran)) {
      this.kamera.sars(etkili ? 0.42 : 0.28);
      this.arayuz.sinema(1.5);
      this.arayuz.parla(etkili ? "beyaz" : bize ? "kirmizi" : "beyaz");
    } else if (olay.agir) {
      akis.don(0.07);
      akis.agirCekim(etkili ? 0.14 : 0.24, etkili ? 0.34 : 0.17);
      this.kamera.sars(etkili ? 0.36 : olay.carpan < 1 ? 0.1 : 0.22);
      if (etkili) this.arayuz.parla("beyaz");
      else if (bize) this.arayuz.parla("kirmizi");
    } else if (olay.gucle) {
      // Seri güçlerin tek tek atışları zamanı ağırlaştırmaz.
      this.kamera.sars(0.08);
    } else {
      // Yakın vuruşta kısacık bir donma, darbenin ağırlığını verir; iri saldıranınki daha uzundur.
      const agirlik = Math.min(1, saldiran.boy / 2.4);
      akis.don(0.03 + agirlik * 0.05);
      this.kamera.sars((bize ? 0.06 : 0.045) + agirlik * 0.08);
    }
  }

  private hasarGoster(olay: HasarOlayi): void {
    const orta = olay.hedef.govdeOrtasi;
    const nokta = this.ekranaCevir(orta.x, orta.y + olay.hedef.gorunum.boy * 0.5, orta.z);
    if (!nokta) return;
    if (olay.bize) this.arayuz.sayiGoster(nokta.x, nokta.y, `-${olay.miktar}`, "bize");
    else if (olay.carpan > 1) this.arayuz.sayiGoster(nokta.x, nokta.y, `${olay.miktar} etkili!`, "etkili");
    else if (olay.carpan < 1) this.arayuz.sayiGoster(nokta.x, nokta.y, `${olay.miktar} zayıf`, "zayif");
    else this.arayuz.sayiGoster(nokta.x, nokta.y, String(olay.miktar), "hasar");
  }

  private ekranaCevir(x: number, y: number, z: number): { x: number; y: number } | null {
    const motor = this.sahne.getEngine();
    const genislik = motor.getRenderWidth();
    const yukseklik = motor.getRenderHeight();
    const nokta = Vector3.Project(
      new Vector3(x, y, z),
      Matrix.IdentityReadOnly,
      this.sahne.getTransformMatrix(),
      this.kamera.kamera.viewport.toGlobal(genislik, yukseklik),
    );
    if (nokta.z < 0 || nokta.z > 1) return null;
    const tuval = this.arayuz.tuval;
    return { x: (nokta.x / genislik) * tuval.clientWidth, y: (nokta.y / yukseklik) * tuval.clientHeight };
  }

  // -------------------------------------------------------------------------
  // Yuva Kristali
  // -------------------------------------------------------------------------

  /** Kristalin eğitmenin elinden çıktığı ve geri döndüğü nokta. */
  private elKonumu(): { x: number; y: number; z: number } {
    const konum = this.egitmen.konum;
    return {
      x: konum.x + Math.sin(this.egitmen.yon) * 0.35,
      y: konum.y + 1.25,
      z: konum.z + Math.cos(this.egitmen.yon) * 0.35,
    };
  }

  private kristalAt(): void {
    if (this.atis) return;
    const hedef = this.hedef;
    if (!hedef) {
      this.arayuz.bildir("Kristali atmak için bir yarene bak");
      return;
    }
    if (this.koleksiyon.kristal <= 0) {
      this.arayuz.bildir("Yuva Kristalin kalmadı; arenalardan kazanabilirsin");
      return;
    }
    if (!this.yaban.yarenler.includes(hedef)) {
      this.arayuz.bildir("Bu yarenin zaten bir eğitmeni var");
      return;
    }
    const mizac = hedef.tur.mizac;
    const oran = canOrani(hedef.birey);
    const olasilik = yakalamaOlasiligi({
      canOrani: oran,
      seviye: hedef.birey.seviye,
      yoldasSeviyesi: this.koleksiyon.yoldas?.seviye ?? 1,
      mizac,
    });
    this.yaban.mesgulYap(hedef, true);
    // Eğitmen attığı yöne döner ve kolunu savurur.
    this.egitmen.firlat(hedef.x, hedef.z);
    this.atis = new KristalAtisi(this.sahne, this.dunya, this.elKonumu(), hedef, Math.random() < olasilik, () =>
      this.elKonumu(),
    );
    this.atisIslendi = false;
  }

  private atisGuncelle(dt: number): void {
    const atis = this.atis;
    if (!atis) return;
    atis.guncelle(dt);
    if (atis.sonuc && !this.atisIslendi) {
      this.atisIslendi = true;
      if (atis.sonuc === "tuttu") this.yakalandi(atis.hedef);
      else this.kristaldenCikti(atis.hedef);
    }
    if (atis.bitti) this.atis = null;
  }

  private yakalandi(yaren: Yaren): void {
    this.koleksiyon.kristalHarca();
    let ek = "";
    const dovus = this.dovus;
    if (dovus && dovus.rakip === yaren) {
      dovus.kes();
      this.dovus = null;
      this.saldiriMolasi = SALDIRI_MOLASI;
      ek = ` ${this.kazananlaraDeneyim(dovus, "yakaladi")}`;
    }
    this.yaban.cikar(yaren, true);
    yaren.alcakUcus = false;
    this.koleksiyon.ekle(yaren.birey);
    this.koleksiyon.odulAl({ oz: YABANIL_OZU });
    this.hedef = null;
    this.arayuz.bildir(`${yaren.ad} koleksiyonuna katıldı!${ek}`);
  }

  private kristaldenCikti(yaren: Yaren): void {
    const kirdi = kristaliKirarMi(yaren.tur.mizac, canOrani(yaren.birey));
    const cikis = kirdi ? `${yaren.ad} kristali yarıp çıktı` : `${yaren.ad} kristalden çıktı`;
    this.arayuz.bildir(kirdi ? `${cikis}! Önce zayıflat` : `${cikis}; biraz daha zayıflat`);
    if (kirdi) {
      const orta = yaren.govdeOrtasi;
      kivilcim(this.sahne, orta.x, orta.y, orta.z, [0.42, 0.93, 0.86], 40, 1.2);
      this.kamera.sars(0.2);
      ses.kristaldenCikis(true);
    }
    if (this.dovus) return;
    this.yaban.mesgulYap(yaren, false);
    // Dövüşsüz denemede yaren ya kaçar ya da karşılık verir.
    // Salda, denizde dövüşemeyen yoldaşa saldırılmaz.
    const dovusulur = !this.denizcilik.binili || (this.yoldas !== null && (this.yoldas.tur.yasam ?? "kara") !== "kara");
    const karsilikVerir =
      dovusulur && (yaren.tur.mizac === "yirtici" || yaren.tur.mizac === "inatci" || yaren.tur.mizac === "dev");
    if (karsilikVerir && this.yoldas && dovusebilirMi(this.yoldas.birey)) {
      // Atış bitmeden yeni dövüş başlamasın diye atış hemen kapatılır.
      this.atis?.kes();
      this.atis = null;
      this.dovusBaslat(yaren, `${cikis} ve saldırıyor! Önce zayıflat`);
    } else {
      this.yaban.urkut(yaren, this.egitmen);
    }
  }

  // -------------------------------------------------------------------------
  // Yoldaş ve koleksiyon
  // -------------------------------------------------------------------------

  /** Yoldaşın görünen yarenini kristaline gönderir. */
  private yoldasiGonder(bekleme: number): void {
    const yaren = this.yoldas;
    if (!yaren) return;
    this.denizcilik.guverteyiBosalt();
    this.yoldas = null;
    this.yareniGonder(yaren, bekleme);
  }

  /** Dışarıdaki bir yareni kristaline gönderir: bir süre bekler, sonra küçülüp kaybolur. */
  private yareniGonder(yaren: Yaren, bekleme: number): void {
    const buyuyen = this.buyuyenler.indexOf(yaren);
    if (buyuyen >= 0) this.buyuyenler.splice(buyuyen, 1);
    this.gidenler.push({ yaren, bekleme, kuculme: KUCULME_SURESI });
  }

  /** Koleksiyondaki yoldaşı eğitmenin yanında belirtir. */
  private yoldasiCikar(birey: YarenBireyi): Yaren {
    const yaren = this.yareniCikar(birey, 0);
    this.yoldas = yaren;
    if (this.denizcilik.binili && this.denizYolu(birey) === "guverte") this.denizcilik.guverteyeAl(yaren);
    return yaren;
  }

  /**
   * Koleksiyondaki bir yareni eğitmenin yanında belirtir.
   * @param sira Eğitmenin çevresindeki yeri: 0 yoldaş, 1 ve sonrası destekler.
   */
  private yareniCikar(birey: YarenBireyi, sira: number): Yaren {
    const tur = YAREN_TURLERI[birey.tur];
    const yaricap = tur.gorunum.yaricap;
    // Yarenler eğitmenin çevresine yayılır; iri olan daha uzağa çıkar.
    const aci = this.egitmen.yon + [1.3, -1.3, 2.6][sira % 3]!;
    const uzaklik = 1.2 + yaricap * 1.6;
    const yer = this.dunya.engeller.cozumle(
      this.egitmen.x + Math.sin(aci) * uzaklik,
      this.egitmen.z + Math.cos(aci) * uzaklik,
      yaricap,
    );
    const yaren = new Yaren(this.sahne, this.dunya, tur, yer.x, yer.z, this.egitmen.yon, 0, { birey });
    yaren.takibeDon();
    yaren.buyukluk = 0;
    this.buyuyenler.push(yaren);
    const orta = yaren.govdeOrtasi;
    patlama(this.sahne, orta.x, orta.y, orta.z, [0.42, 0.93, 0.86], 22);
    ses.belirme();
    yarenSesi.seslen(yaren, "sevinc", 0.55);
    return yaren;
  }

  /** Sahadaki destek yarenleri koleksiyondaki destek listesine uydurur: gideni gönderir, geleni çıkarır. */
  private destekleriEsle(): void {
    const olmasiGereken = this.koleksiyon.destekler;
    for (let i = this.destekler.length - 1; i >= 0; i--) {
      const yaren = this.destekler[i]!;
      if (olmasiGereken.includes(yaren.birey)) continue;
      this.destekler.splice(i, 1);
      if (yaren !== this.yoldas) this.yareniGonder(yaren, 0);
    }
    for (const birey of olmasiGereken) {
      if (this.yoldas?.birey === birey || this.destekler.some((yaren) => yaren.birey === birey)) continue;
      this.destekler.push(this.yareniCikar(birey, this.destekler.length + 1));
    }
  }

  /** Sıradaki yareni yoldaşın yanına destek olarak çağırır. */
  private destekCagir(no?: number): void {
    if (this.atis || this.binekteEngelle()) return;
    if (this.denizcilik.binili) {
      this.arayuz.bildir("Salda bir yarene yer var; destek karada çağrılır");
      return;
    }
    if (this.meydan) {
      this.arayuz.bildir("Arenada bire bir dövüşülür; destek çağrılmaz");
      return;
    }
    if (!this.yoldas) {
      this.arayuz.bildir("Önce yoldaşın yanında olmalı");
      return;
    }
    const birey = no === undefined ? this.koleksiyon.siradakiDestek() : this.koleksiyon.bul(no);
    if (!birey || !this.koleksiyon.destekCagir(birey.no)) {
      this.arayuz.bildir(
        this.koleksiyon.sahadakiSayi >= SAHA_SINIRI
          ? `Aynı anda en çok ${SAHA_SINIRI} yaren dışarıda olabilir`
          : this.koleksiyon.sayi < 2
            ? "Koleksiyonunda çağıracak başka yaren yok"
            : birey
              ? `${yarenAdi(birey)} şu anda çağrılamaz`
              : "Öbür yarenlerin dinleniyor",
      );
      return;
    }
    this.destekleriEsle();
    this.dovusuYenile();
    this.arayuz.bildir(`${yarenAdi(birey)} desteğe geldi! Sahada ${this.koleksiyon.sahadakiSayi} yaren var`);
    if (this.arayuz.koleksiyonAcik) this.koleksiyonuYenile();
  }

  /** Destekleri kristallerine geri alır; `no` verilirse yalnızca onu. */
  private destekleriGeriAl(no?: number): void {
    if (this.atis) return;
    if (this.koleksiyon.destekler.length === 0) {
      this.arayuz.bildir("Dışarıda destek yaren yok; G ile çağırabilirsin");
      return;
    }
    if (no === undefined) this.koleksiyon.destekleriGeriAl();
    else this.koleksiyon.destekGeriAl(no);
    this.destekleriEsle();
    this.dovusuYenile();
    this.arayuz.bildir(no === undefined ? "Destekler kristallerine döndü" : "Destek kristaline döndü");
    if (this.arayuz.koleksiyonAcik) this.koleksiyonuYenile();
  }

  /** Yarenin bir gücünü Güç Özü ile geliştirir. */
  private gucGelistir(no: number, sira: number): void {
    const birey = this.koleksiyon.bul(no);
    if (!birey) return;
    const guc = turunGucleri(YAREN_TURLERI[birey.tur])[sira];
    const sonuc = this.koleksiyon.gucGelistir(no, sira);
    if (sonuc === "gelisti" && guc) {
      ses.seviye();
      const sahadaki = [this.yoldas, ...this.destekler].find((yaren) => yaren?.birey === birey);
      if (sahadaki) {
        const orta = sahadaki.govdeOrtasi;
        patlama(this.sahne, orta.x, orta.y + 0.3, orta.z, guc.efekt.iz, 36, 1.2);
        halka(this.sahne, orta.x, sahadaki.model.kok.position.y + 0.15, orta.z, guc.efekt.renk, 1.4 + sahadaki.yaricap, 0.5);
      }
      this.arayuz.bildir(`${yarenAdi(birey)}: ${guc.ad} ${birey.gucKademeleri[sira]}. kademeye çıktı, hasarı arttı`);
    } else if (sonuc === "ozYetmiyor") {
      this.arayuz.bildir("Güç Özün yetmiyor; yabanıl yarenleri ve arenaları yenerek kazanırsın");
    } else if (sonuc === "sonKademe") {
      this.arayuz.bildir("Bu güç son kademesinde");
    }
    if (this.arayuz.koleksiyonAcik) this.koleksiyonuYenile();
  }

  /** Dinlenmesi biten yoldaş kendiliğinden eğitmenin yanına döner. */
  private yoldasiGeriGetir(): void {
    if (this.yoldas || this.gidenler.length > 0) return;
    const birey = this.koleksiyon.yoldas;
    if (!birey || !dovusebilirMi(birey)) return;
    if (this.denizcilik.binili && this.denizYolu(birey) === "kristal") return;
    this.yoldasiCikar(birey);
    this.arayuz.bildir(`${yarenAdi(birey)} ${this.karadaBekleyen ? "yeniden yanında" : "dinlendi ve yanına döndü"}`);
    this.karadaBekleyen = false;
  }

  /** Koleksiyondaki yaren denize nasıl gelir. */
  private denizYolu(birey: YarenBireyi): DenizYolu {
    const { yasam, gorunum } = YAREN_TURLERI[birey.tur];
    const boy = kademe(birey.tur, birey.seviye).boy;
    return denizYolu(yasam ?? "kara", gorunum.boy * boy, gorunum.yaricap * boy);
  }

  /** Sala binildi: destekler kristallerine döner, yoldaş güverteye çıkar, yüzer ya da kristalinde bekler. */
  private salaBinildi(): void {
    this.danisman.kapat();
    if (this.koleksiyon.destekler.length > 0) {
      this.koleksiyon.destekleriGeriAl();
      this.destekleriEsle();
    }
    const yoldas = this.yoldas;
    if (!yoldas) {
      this.arayuz.bildir("Denize açıldın! W ile kürek çek, Shift ile yelken aç");
      return;
    }
    const yol = this.denizYolu(yoldas.birey);
    if (yol === "guverte") this.denizcilik.guverteyeAl(yoldas);
    else if (yol === "kristal") {
      this.karadaBekleyen = true;
      this.yoldasiGonder(0);
    }
    this.arayuz.bildir(
      yol === "kristal"
        ? `${yoldas.ad} sala sığmaz; kristalinde bekliyor. W ile kürek çek, Shift ile yelken aç`
        : `${yoldas.ad} ${yol === "guverte" ? "güvertede" : "yanı başında"}! W ile kürek çek, Shift ile yelken aç`,
    );
    if (yol !== "kristal") yarenSesi.seslen(yoldas, "sevinc", 0.6);
  }

  /** Sudaki yarenler salın altından geçmez, yanına kayar. */
  private salinOnundenCekil(): void {
    const sal = this.denizcilik.sal;
    if (!sal) return;
    for (const yaren of [...this.yaban.yarenler, ...(this.yoldas ? [this.yoldas] : [])]) {
      if (!yaren.etkin || yaren.durum === "salda" || yaren.tur.yasam === "hava") continue;
      const dx = yaren.x - sal.x;
      const dz = yaren.z - sal.z;
      const uzaklik = Math.hypot(dx, dz) || 1e-6;
      const tasma = SAL_BOSLUGU + yaren.yaricap - uzaklik;
      if (tasma > 0) yaren.kay((dx / uzaklik) * tasma, (dz / uzaklik) * tasma);
    }
  }

  /** Binekteyken sahadaki yarenler değişmez; oyuncuya önce inmesi söylenir. */
  private binekteEngelle(): boolean {
    if (!this.binicilik.binek) return false;
    this.arayuz.bildir("Önce yareninden in (R)");
    return true;
  }

  private siradakiniCagir(): void {
    const siradaki = this.koleksiyon.siradaki();
    if (!siradaki) {
      this.arayuz.bildir(
        this.koleksiyon.sayi < 2 ? "Koleksiyonunda başka yaren yok" : "Öbür yarenlerin dinleniyor",
      );
      return;
    }
    this.yoldasDegistir(siradaki.no);
  }

  /** Verilen yareni yoldaş yapar; dövüş sürüyorsa dövüşe o devam eder. */
  private yoldasDegistir(no: number): void {
    const onceki = this.koleksiyon.yoldas;
    if (onceki?.no === no && this.yoldas) return;
    if (this.atis || this.binekteEngelle()) return;
    const birey = this.koleksiyon.bul(no);
    if (!birey) return;
    if (this.denizcilik.binili) {
      const yol = this.denizYolu(birey);
      if (yol === "kristal" || (this.dovus && yol === "guverte")) {
        this.arayuz.bildir(yol === "kristal" ? `${yarenAdi(birey)} sala sığmaz` : `${yarenAdi(birey)} denizde dövüşemez`);
        return;
      }
    }
    if (!this.koleksiyon.yoldasYap(no)) {
      this.arayuz.bildir(`${yarenAdi(birey)} dinleniyor`);
      return;
    }
    const eski = this.yoldas;
    const destekSirasi = this.destekler.findIndex((aday) => aday.birey === birey);
    let yaren: Yaren;
    if (destekSirasi >= 0) {
      // Destekteki yaren yoldaş olur; eski yoldaş destek olarak dışarıda kalır.
      yaren = this.destekler[destekSirasi]!;
      this.yoldas = yaren;
      if (eski && this.koleksiyon.destekMi(eski.birey.no)) this.destekler[destekSirasi] = eski;
      else {
        this.destekler.splice(destekSirasi, 1);
        if (eski) this.yareniGonder(eski, 0);
      }
    } else {
      this.yoldasiGonder(0);
      yaren = this.yoldasiCikar(birey);
    }
    this.dovusuYenile();
    if (this.meydan) this.meydan.ara = Math.min(this.meydan.ara, 0.6);
    this.arayuz.bildir(destekSirasi >= 0 ? `Komut artık ${yaren.ad}'de` : `${yaren.ad} yanında!`);
    if (this.arayuz.koleksiyonAcik) this.koleksiyonuYenile();
  }

  private sifaVer(no: number): void {
    const birey = this.koleksiyon.bul(no);
    if (!birey) return;
    if (this.koleksiyon.sifa <= 0) {
      this.arayuz.bildir("Şifa meyven yok; arenalardan ve obalardan kazanabilirsin");
      return;
    }
    if (this.dovus?.katilanlar.some((yaren) => yaren.birey === birey)) {
      this.arayuz.bildir("Dövüş sırasında eşya kullanılmaz");
      return;
    }
    const ad = yarenAdi(birey);
    this.arayuz.bildir(this.koleksiyon.sifaKullan(no) ? `${ad} şifa meyvesini yedi, canı doldu` : `${ad} zaten sağlıklı`);
    if (this.arayuz.koleksiyonAcik) this.koleksiyonuYenile();
  }

  private koleksiyonuAc(): void {
    if (this.girdi.kilitli) document.exitPointerLock();
    this.koleksiyonuYenile();
  }

  private koleksiyonuYenile(): void {
    this.pencereSayaci = PENCERE_YENILEME;
    const koleksiyon = this.koleksiyon;
    const yoldasNo = koleksiyon.yoldas?.no ?? null;
    const satirlar: KoleksiyonSatiri[] = koleksiyon.yarenler.map((birey) => {
      const tur = YAREN_TURLERI[birey.tur];
      const dinleniyor = birey.dinlenme > 0;
      const yarali = birey.can < azamiCan(birey);
      const destek = koleksiyon.destekMi(birey.no);
      return {
        no: birey.no,
        ad: tur.alfa ? `${yarenAdi(birey)} · Alfa` : yarenAdi(birey),
        seviye: birey.seviye,
        elementRengi: ELEMENTLER[tur.element].renk,
        canOrani: canOrani(birey),
        durum: dinleniyor
          ? `Dinleniyor ${sureYaz(birey.dinlenme)}`
          : birey.no === yoldasNo
            ? "Yoldaş"
            : destek
              ? "Destekte"
              : "Kristalinde",
        yoldas: birey.no === yoldasNo,
        secilebilir: !dinleniyor,
        sifaVerilebilir:
          koleksiyon.sifa > 0 && (dinleniyor || yarali) && !this.dovus?.katilanlar.some((yaren) => yaren.birey === birey),
        destek,
        cagrilabilir:
          !destek && !dinleniyor && birey.no !== yoldasNo && !this.meydan && koleksiyon.sahadakiSayi < SAHA_SINIRI,
        gucler: turunGucleri(tur)
          .slice(0, bilinenGucSayisi(birey.seviye))
          .map((guc, sira) => {
            const kademe = birey.gucKademeleri[sira] ?? 1;
            const bedel = gelistirmeBedeli(kademe);
            return {
              ad: sira === 0 ? gucAdi(guc.ad, birey.tur, birey.seviye) : guc.ad,
              kademe,
              bedel,
              alinabilir: bedel !== null && koleksiyon.oz >= bedel,
            };
          }),
      };
    });
    const ozet = `${koleksiyon.sayi} yaren · ${koleksiyon.kristal} Yuva Kristali · ${koleksiyon.sifa} şifa meyvesi · ${koleksiyon.oz} Güç Özü`;
    this.arayuz.koleksiyonAc(ozet, satirlar, {
      sec: (no) => this.yoldasDegistir(no),
      sifa: (no) => this.sifaVer(no),
      destek: (no) => (koleksiyon.destekMi(no) ? this.destekleriGeriAl(no) : this.destekCagir(no)),
      gelistir: (no, sira) => this.gucGelistir(no, sira),
    });
  }

  /** Belirirken büyüyen ve kristaline dönerken küçülen yarenleri ilerletir. */
  private gecisleriGuncelle(dt: number): void {
    for (let i = this.buyuyenler.length - 1; i >= 0; i--) {
      const yaren = this.buyuyenler[i]!;
      yaren.buyukluk = Math.min(1, yaren.buyukluk + dt / BUYUME_SURESI);
      if (yaren.buyukluk >= 1) this.buyuyenler.splice(i, 1);
    }
    for (let i = this.gidenler.length - 1; i >= 0; i--) {
      const giden = this.gidenler[i]!;
      giden.yaren.guncelle(dt, this.egitmen);
      if (giden.bekleme > 0) {
        giden.bekleme -= dt;
        continue;
      }
      giden.kuculme -= dt;
      giden.yaren.buyukluk = Math.max(0, giden.kuculme / KUCULME_SURESI);
      if (giden.kuculme <= 0) {
        giden.yaren.kaldir();
        this.gidenler.splice(i, 1);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Arayüz
  // -------------------------------------------------------------------------

  private arayuzGuncelle(oynaniyor: boolean): void {
    const birey = oynaniyor ? this.koleksiyon.yoldas : null;
    if (!birey) {
      this.arayuz.yoldasGoster(null);
      this.arayuz.hedefGoster(null);
      this.arayuz.cantaGoster(null);
      return;
    }
    const gorev = this.gorevMetni();
    if (gorev !== this.sonGorev) {
      this.sonGorev = gorev;
      this.arayuz.gorevYaz(gorev);
    }
    const tur = YAREN_TURLERI[birey.tur];
    const azami = azamiCan(birey);
    const guc = gucAdi(tur.guc.ad, birey.tur, birey.seviye);
    const dovus = this.dovus;
    const yoldasDovuste = dovus?.bizim.birey === birey;
    const gucler = turunGucleri(tur)
      .slice(0, bilinenGucSayisi(birey.seviye))
      .map((tanim, sira) => ({
        ad: sira === 0 ? guc : tanim.ad,
        kademe: birey.gucKademeleri[sira] ?? 1,
        oran: dovus && yoldasDovuste ? dovus.gucOrani(sira) : 1,
      }));
    this.arayuz.yoldasGoster({
      // Dönüşmüş alfa, dövüş biçiminin adıyla görünür.
      ad: this.yoldas?.birey === birey ? this.yoldas.ad : yarenAdi(birey),
      seviye: birey.seviye,
      elementRengi: ELEMENTLER[tur.element].renk,
      canOrani: birey.can / azami,
      canYazisi: `${Math.ceil(birey.can)} / ${azami} can`,
      deneyimOrani: birey.deneyim / gerekenDeneyim(birey.seviye),
      durum: birey.dinlenme > 0 ? `Dinleniyor ${sureYaz(birey.dinlenme)}` : this.dovus ? "Dövüşte" : "",
      gucler,
      destekler: this.koleksiyon.destekler.map((destek) => ({
        ad: yarenAdi(destek),
        seviye: destek.seviye,
        elementRengi: ELEMENTLER[YAREN_TURLERI[destek.tur].element].renk,
        canOrani: Math.ceil(canOrani(destek) * 50) / 50,
      })),
    });
    this.arayuz.cantaGoster({
      kristal: this.koleksiyon.kristal,
      sifa: this.koleksiyon.sifa,
      oz: this.koleksiyon.oz,
      odun: this.denizcilik.odun,
      yaren: this.koleksiyon.sayi,
    });

    const hedef = this.hedef;
    if (!hedef) {
      this.arayuz.hedefGoster(null);
      return;
    }
    const mizac = MIZAC_ADI[hedef.tur.mizac];
    const gucTuslari = gucler.length > 1 ? `1–${gucler.length} — güçler` : `1 — ${guc}`;
    this.arayuz.hedefGoster({
      ad: hedef.ad,
      seviye: hedef.birey.seviye,
      elementRengi: ELEMENTLER[hedef.tur.element].renk,
      // Çubuk her can puanında değil, gözle görülür adımlarda yenilensin.
      canOrani: Math.ceil(canOrani(hedef.birey) * 50) / 50,
      ipucu: this.meydan
        ? `Arena yareni · ${gucTuslari} · Tab — yaren değiştir · F — çekil`
        : this.dovus
          ? `${gucTuslari} · G — destek çağır · Q — kristal at · F — geri çağır`
          : this.binicilik.binek
            ? `${mizac} · Q — kristal at · dövüşmek için in (R)`
            : `${mizac} · F — yoldaşını sal · Q — kristal at`,
    });
  }
}

/** "#rrggbb" rengini 0..1 aralığında üçlüye çevirir. */
function hexRenk(hex: string): [number, number, number] {
  const sayi = Number.parseInt(hex.slice(1), 16);
  return [((sayi >> 16) & 255) / 255, ((sayi >> 8) & 255) / 255, (sayi & 255) / 255];
}
