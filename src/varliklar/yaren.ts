import { gucAdi, kademe, kademeSirasi, yarenAdi } from "../veri/evrimler";
import type { Scene } from "@babylonjs/core";
import { aciFarki, kistir, yumusatma } from "../cekirdek/matematik";
import { SU_SEVIYESI } from "../dunya/arazi";
import { deniz } from "../dunya/deniz";
import type { Dunya } from "../dunya/dunya";
import { EngelIzgarasi } from "../dunya/carpisma";
import { HAVA_SINIRI, KARA_SINIRI, SU_SINIRI, hareketCozumle, type HareketSiniri } from "../dunya/hareket";
import { bireyOlustur, canOrani, gucCarpani, ozellikler, type YarenBireyi } from "../kurallar/birey";
import { bilinenGucSayisi, turunGucleri } from "../veri/gucler";
import { IzTakibi } from "../kurallar/izTakibi";
import type { KadrajGovdesi } from "../kurallar/kadraj";
import { AZAMI_IRTIFA, binekHizi, binilebilirMi } from "../kurallar/binek";
import type { GucTanimi, YarenGorunumu, YarenTuru } from "../veri/yarenler";
import { onUzanim } from "./uzanim";
import { YarenModeli } from "./yarenModeli";

/**
 * - bekliyor: olduğu yerde durur (minderde ya da dünyada).
 * - iniyor: minderden yere atlar.
 * - takip: liderin izini sürer.
 * - serbest: nereye gideceğini dışarıdan alır (yabanıl dolaşma, dövüş).
 * - binek: sırtındaki eğitmen onu sürer.
 * - salda: salın güvertesinde durur.
 */
export type YarenDurumu = "bekliyor" | "iniyor" | "takip" | "serbest" | "binek" | "salda";

/** Yareni kurarken verilebilecek ek bilgiler. */
export interface YarenSecenekleri {
  /** Yarenin seviyesi ve canı; verilmezse birinci seviyede yeni bir yaren. */
  birey?: YarenBireyi;
  /** Türün ölçüsüne göre boyu; sürüdekiler birbirinden biraz farklı olsun diye. */
  olcek?: number;
  /** Nefes ve kuyruk hareketinin başlangıç anı. */
  zamanKaymasi?: number;
}

/** Yarenin peşinden gittiği kişi. */
export interface Lider {
  x: number;
  z: number;
}

const KOSU_HIZI = 7.2;
/** Takip ederken inilen en düşük hız (metre/saniye). */
const EN_DUSUK_HIZ = 0.9;
/** Yaren lidere bu kadar yaklaşınca en düşük hıza iner (metre). */
const RAHAT_ARALIK = 1.2;
/** Aradaki her fazladan metre için eklenen hız (1/saniye). */
const ARALIK_KAZANCI = 3;
/** Lider bundan uzaklaşırsa yaren yanına ışınlanır. */
const ISINLANMA_MESAFESI = 32;
/** Yüzen ve uçan yarenin, geride kalınca koşu hızının kaç katına çıkabildiği. */
const YELKENE_YETISME = 1.75;
/** İz bundan uzunsa yaren arayı kapatmak için koşar. */
const KOSMA_IZ_UZUNLUGU = 6;
const INIS_SURESI = 0.42;
/** Minderden inerken atladığı uzaklık (metre). */
const INIS_UZAKLIGI = 1.0;
/** İndiği yer lidere bundan yakın olmamalı (metre). */
const LIDERE_EN_AZ_UZAKLIK = 0.8;

/** Yüksekten uçan yaren ağaçlara ve kayalara takılmaz. */
const BOS_ENGELLER = new EngelIzgarasi();
/** Bu yüksekliğin üstünde uçan yaren engellerin üstünden geçer (metre). */
const ENGEL_USTU = 2.4;
/** Uçan yarenin dövüşürken ve eğitmenini izlerken yerden yüksekliği (metre). */
const ALCAK_UCUS = 0.55;
/** Binekken bu yüksekliğin üstünde ağaçlara takılmaz (metre). */
const BINEK_ENGEL_USTU = 7;
/** Uçan bineğin yükselip alçalma hızı (metre/saniye). */
const DIKEY_HIZ = 8;
/** Sıçrayan ya da savrulan yareni yere çeken ivme (metre/saniye²). */
const HAVA_SURTUNMESI = 3.2;
const YERCEKIMI = 17;
/** Alfa yarenin biçim değiştirirken büyüyerek belirme süresi (saniye). */
const DONUSUM_SURESI = 0.6;

/** Dünyadaki bir yaren: modeli, durumu ve hareketi. */
export class Yaren {
  x: number;
  z: number;
  /** Baktığı yön (radyan); 0 iken +Z'ye bakar. */
  yon: number;
  /** O anki gerçek hızı (metre/saniye). */
  hiz = 0;
  durum: YarenDurumu = "bekliyor";
  /** Seviyesi, deneyimi ve canı. */
  birey: YarenBireyi;
  /** Bayıldı mı; bayılan yaren kıpırdamaz. */
  baygin = false;
  /** Uçan yaren alçaktan mı uçsun; dövüşte rakibiyle aynı hizaya iner. */
  alcakUcus = false;
  /** Yerden o anki yüksekliği (metre); yalnızca uçan türlerde sıfırdan büyüktür. */
  irtifa = 0;
  /** Darbeyle ya da sıçrayarak yerden kesildiği yükseklik (metre) ve dikey hızı. */
  private savrulma = 0;
  private dikeyHiz = 0;
  /** Bu karede yere indiyse çarpma hızı; değilse 0. */
  inisHizi = 0;
  /** Binekken eğitmenin istediği yön, hız ve dikey hareket. */
  private surus = { x: 0, z: 0, hizli: false, dikey: 0 };
  /** Uçan bineğin çıkmak istediği yükseklik (metre). */
  private binekIrtifasi = ALCAK_UCUS;
  /** Arazide nereye kadar gidebildiği: karada yürüyen, yüzen ya da uçan. */
  private readonly sinir: HareketSiniri;
  /** Bu yarenin türünün ölçüsüne göre boyu; sürüdekiler birbirinden biraz farklıdır. */
  private readonly tabanOlcek: number;
  /** Evrim kademesinin boy çarpanı; evrilince yeni değerine doğru ağır ağır büyür. */
  private kademeBoyu: number;

  /** O an görünen model; alfa yaren dönüşünce öbür modeline geçer. */
  model: YarenModeli;
  /** Alfa yaren dövüş biçimine dönüşmüş mü. */
  donusmus = false;
  /** Küçük biçimin ve (kurulduysa) dönüşmüş biçimin modelleri. */
  private readonly kucukModel: YarenModeli;
  private alfaModel: YarenModeli | null = null;
  /** Dönüşüm geçişi: biçim değişince 0'dan 1'e çıkar, model o sırada büyüyerek belirir. */
  private gecis = 1;
  /** Bu karede gidilmek istenen yer ve hız; her karede yeniden verilmelidir. */
  private niyet: { x: number; z: number; hiz: number } | null = null;
  /** Bu karede bakılmak istenen nokta. */
  private bakis: { x: number; z: number; govdeyle: boolean } | null = null;
  private buyume = 1;
  private readonly iz = new IzTakibi();
  private readonly beklemeYonu: number;
  private hizX = 0;
  private hizZ = 0;
  private takilmaSuresi = 0;
  private atlananNokta = 0;
  private inis: { x0: number; z0: number; x1: number; z1: number; y0: number; sure: number } | null = null;

  /**
   * @param yukseklik Beklerken zeminden ne kadar yukarıda durduğu (minderin yüksekliği).
   */
  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    readonly tur: YarenTuru,
    x: number,
    z: number,
    yon: number,
    private yukseklik = 0,
    secenekler: YarenSecenekleri = {},
  ) {
    this.x = x;
    this.z = z;
    this.yon = yon;
    this.beklemeYonu = yon;
    this.birey = secenekler.birey ?? bireyOlustur(0, tur.kimlik, 1);
    this.sinir = tur.yasam === "hava" ? HAVA_SINIRI : tur.yasam === "su" ? SU_SINIRI : KARA_SINIRI;
    this.tabanOlcek = secenekler.olcek ?? 1;
    this.kademeBoyu = kademe(this.birey.tur, this.birey.seviye).boy;
    this.kucukModel = new YarenModeli(sahne, tur, dunya.golgeler, secenekler.zamanKaymasi, kademeSirasi(this.birey.tur, this.birey.seviye));
    this.model = this.kucukModel;
    this.model.kok.scaling.setAll(this.olcek);
    this.model.kok.position.set(x, this.zemin() + yukseklik, z);
    this.model.kok.rotation.y = yon;
  }

  /** Yaren bulunduğu yerden inip lideri izlemeye başlar. */
  takibeBasla(lider: Lider): void {
    if (this.durum !== "bekliyor") return;
    // Minderin dışına, liderin yanına iner: önce sağını solunu dener ki
    // liderin üstüne atlamasın.
    const taban = Math.atan2(lider.x - this.x, lider.z - this.z);
    let hedef: { x: number; z: number } | null = null;
    for (const sapma of [0.9, -0.9, 1.7, -1.7, 0]) {
      const aday = this.dunya.engeller.cozumle(
        this.x + Math.sin(taban + sapma) * INIS_UZAKLIGI,
        this.z + Math.cos(taban + sapma) * INIS_UZAKLIGI,
        this.gorunum.yaricap,
      );
      hedef ??= aday;
      if (Math.hypot(aday.x - lider.x, aday.z - lider.z) >= LIDERE_EN_AZ_UZAKLIK) {
        hedef = aday;
        break;
      }
    }
    if (!hedef) return;
    this.inis = { x0: this.x, z0: this.z, x1: hedef.x, z1: hedef.z, y0: this.yukseklik, sure: 0 };
    this.durum = "iniyor";
    this.iz.sifirla();
  }

  /** Modelin ölçeği: kendi boyu ile evrim kademesinin boyunun çarpımı. */
  get olcek(): number {
    return this.tabanOlcek * this.kademeBoyu;
  }

  /** O anki biçiminin görünümü: alfa yaren dönüşmüşse dövüş biçimininki. */
  get gorunum(): YarenGorunumu {
    return this.donusmus && this.tur.alfa ? this.tur.alfa.gorunum : this.tur.gorunum;
  }

  /** Yarenin o anki adı; evrildikçe değişir, dönüşmüş alfa dövüş biçiminin adını taşır. */
  get ad(): string {
    return this.donusmus && this.tur.alfa ? this.tur.alfa.ad : yarenAdi(this.birey);
  }

  /** Dönüşmüş alfanın saldırı ve savunma çarpanları; dönüşmemişse 1. */
  get alfaCarpani(): { saldiri: number; savunma: number } {
    const alfa = this.donusmus ? this.tur.alfa : undefined;
    return { saldiri: alfa?.saldiri ?? 1, savunma: alfa?.savunma ?? 1 };
  }

  /**
   * Alfa yareni dövüş biçimine dönüştürür ya da küçük haline döndürür.
   * Biçim değişirse true döndürür; alfa olmayan türde bir şey yapmaz.
   */
  donustur(acik: boolean): boolean {
    const alfa = this.tur.alfa;
    if (!alfa || acik === this.donusmus) return false;
    const eski = this.model;
    const yeni = acik ? this.alfayiHazirla(alfa) : this.kucukModel;
    this.donusmus = acik;
    yeni.kok.position.copyFrom(eski.kok.position);
    yeni.kok.rotation.y = eski.kok.rotation.y;
    yeni.ucuyor = eski.ucuyor;
    yeni.bayilt(this.baygin);
    yeni.goster(eski.kok.isEnabled());
    eski.goster(false);
    this.model = yeni;
    this.gecis = 0;
    this.olcegiUygula();
    return true;
  }

  /** Dövüş biçiminin modelini kurar; yaren görününce çağrılır ki dönüşürken gövdesi hazır olsun. */
  private alfayiHazirla(alfa: NonNullable<YarenTuru["alfa"]>): YarenModeli {
    if (!this.alfaModel) {
      // Şablonu türünkinden ayrı tutulur.
      const bicim = { ...this.tur, kimlik: `${this.tur.kimlik}-alfa`, gorunum: alfa.gorunum } as unknown as YarenTuru;
      this.alfaModel = new YarenModeli(this.sahne, bicim, this.dunya.golgeler, 0, kademeSirasi(this.birey.tur, this.birey.seviye));
      this.alfaModel.goster(false);
      this.alfaModel.hizlandir();
    }
    return this.alfaModel;
  }

  private olcegiUygula(): void {
    // Yeni biçim küçükten başlayıp hafifçe taşarak tam boyuna gelir.
    const t = this.gecis;
    const belirme = t >= 1 ? 1 : 0.25 + 0.75 * (1 - Math.pow(1 - t, 3)) + Math.sin(t * Math.PI) * 0.12;
    this.model.kok.scaling.setAll(Math.max(0.001, this.olcek * this.buyume * belirme));
  }

  /** İmza gücünün o anki adı. */
  get gucAdi(): string {
    return gucAdi(this.tur.guc.ad, this.birey.tur, this.birey.seviye);
  }

  /** İmza gücünün hasarına evrim kademesinden gelen çarpan. */
  get gucCarpani(): number {
    return kademe(this.birey.tur, this.birey.seviye).guc;
  }

  /** Yarenin o anki seviyesinde bildiği güçler: imza gücü ve elementinden öğrendikleri. */
  get gucler(): readonly GucTanimi[] {
    return turunGucleri(this.tur).slice(0, bilinenGucSayisi(this.birey.seviye));
  }

  /** Verilen sıradaki gücün o anki adı; evrim sıfatı yalnızca imza gücüne eklenir. */
  gucunAdi(sira: number): string {
    const guc = turunGucleri(this.tur)[sira];
    if (!guc) return "";
    return sira === 0 ? this.gucAdi : guc.ad;
  }

  /** Verilen sıradaki gücün hasar çarpanı: evrim kademesi ve gücün kendi kademesi. */
  gucununCarpani(sira: number): number {
    return gucCarpani(this.birey, sira);
  }

  /** Çarpışma yarıçapı (metre). */
  get yaricap(): number {
    return this.gorunum.yaricap * this.olcek;
  }

  /** Altındaki zeminden ya da sudan ne kadar yüksekte uçtuğu (metre). */
  get irtifaYuksekligi(): number {
    return this.irtifa;
  }

  /** Gövdesinin ortasından burnuna uzaklık (metre); yakın dövüşte karşı karşıya duruş buna göredir. */
  get onUzanim(): number {
    return onUzanim(this.gorunum) * this.olcek;
  }

  /** Kameranın yareni ekrana sığdırmak için ayırdığı yer; uçarken açık kanatları da sayılır. */
  get kadrajGovdesi(): KadrajGovdesi {
    const kanat = this.model.ucuyor ? this.yaricap * 1.9 : 0;
    const { x, y, z } = this.govdeOrtasi;
    const tepe = y + this.boy / 2;
    // Yüzenin yalnızca suyun üstünde kalan yanı görünür.
    const alt = this.tur.yasam === "su" ? Math.min(tepe - 0.3, Math.max(y - this.boy / 2, SU_SEVIYESI - 0.15)) : y - this.boy / 2;
    return { x, y: (tepe + alt) / 2, z, en: Math.max(this.yaricap, this.onUzanim * 0.9, kanat), yariBoy: (tepe - alt) / 2 };
  }

  /** O anki boyu (metre). */
  get boy(): number {
    return this.gorunum.boy * this.olcek;
  }

  /** Eğitmen sırtına binebilir mi. */
  get binilebilir(): boolean {
    return binilebilirMi(this.tur, this.olcek);
  }

  /** Eğitmen sırtına bindi: artık onu izlemez, `sur` ile yönetilir. */
  bin(): void {
    this.durum = "binek";
    this.inis = null;
    this.yukseklik = 0;
    this.niyet = null;
    this.bakis = null;
    this.binekIrtifasi = this.tur.yasam === "hava" ? 2.2 : 0;
    this.surus = { x: 0, z: 0, hizli: false, dikey: 0 };
    this.model.binekli = true;
  }

  /** Eğitmen indi: yaren yeniden peşine takılır. */
  binektenIndir(): void {
    if (this.durum !== "binek") return;
    this.model.binekli = false;
    this.model.yalpa = 0;
    this.model.burun = 0;
    this.takibeDon();
  }

  /**
   * Bineği sürer; her karede çağrılır.
   * @param x İstenen yönün X bileşeni (dünya ekseninde, boyu en fazla 1).
   * @param dikey Uçan binekte 1 yüksel, -1 alçal.
   */
  sur(x: number, z: number, hizli: boolean, dikey: number): void {
    this.surus = { x, z, hizli, dikey };
  }

  /** Salın güvertesine çıkar; artık yerini `guverteyeKoy` belirler. */
  guverteyeCik(): void {
    this.durum = "salda";
    this.inis = null;
    this.yukseklik = 0;
    this.niyet = null;
    this.bakis = null;
  }

  /** Güvertedeki yerini ve salın yatışını verir; her karede çağrılır. */
  guverteyeKoy(yer: { x: number; y: number; z: number }, yon: number, burun: number, yalpa: number): void {
    if (this.durum !== "salda") return;
    this.x = yer.x;
    this.z = yer.z;
    this.yon = yon;
    this.model.burun = burun;
    this.model.yalpa = yalpa;
    this.model.kok.position.set(yer.x, yer.y, yer.z);
    this.model.kok.rotation.y = yon;
  }

  /** Güverteden iner ve yeniden eğitmenin peşine takılır. */
  guverteden(): void {
    if (this.durum !== "salda") return;
    this.model.burun = 0;
    this.model.yalpa = 0;
    this.takibeDon();
  }

  /** Yareni yukarı fırlatır: darbeyle havalanma ya da sıçrama (metre/saniye). İri yaren az kalkar. */
  sicra(hiz: number): void {
    if (hiz > this.dikeyHiz) this.dikeyHiz = hiz;
  }

  /** Yareni engellere uyarak biraz yana iter; dövüşte iç içe geçmesinler diye. */
  kay(dx: number, dz: number): void {
    const varilan = hareketCozumle(this.dunya.arazi, this.engeller, this.x, this.z, this.x + dx, this.z + dz, this.yaricap, this.sinir);
    this.x = varilan.x;
    this.z = varilan.z;
  }

  /** Gövdesinin ortası; güçler ve kristal buraya nişan alır. */
  get govdeOrtasi(): { x: number; y: number; z: number } {
    return { x: this.x, y: this.model.kok.position.y + this.gorunum.boy * this.olcek * 0.5, z: this.z };
  }

  /** Çiziliyor ve güncelleniyor mu; uzaktaki yabanıl yarenler kapatılır. */
  get etkin(): boolean {
    return this.model.kok.isEnabled();
  }

  set etkin(deger: boolean) {
    this.model.goster(deger);
  }

  /** Yarenin görünen büyüklüğü: 1 tam boy, 0 görünmez. Kristale girerken küçülür. */
  set buyukluk(deger: number) {
    this.buyume = deger;
    this.olcegiUygula();
  }

  get buyukluk(): number {
    return this.buyume;
  }

  /** Yareni dışarıdan yönlendirilir hale getirir; `yonlendir` ile yürütülür. */
  serbestBirak(): void {
    this.durum = "serbest";
    this.inis = null;
    this.yukseklik = 0;
    this.niyet = null;
  }

  /** Yaren yeniden liderinin peşine takılır. */
  takibeDon(): void {
    this.durum = "takip";
    this.inis = null;
    this.yukseklik = 0;
    this.iz.sifirla();
    this.takilmaSuresi = 0;
    this.atlananNokta = 0;
  }

  /** Serbest yarene bu karede gideceği yeri ve en yüksek hızını söyler. */
  yonlendir(x: number, z: number, hiz: number): void {
    this.niyet = { x, z, hiz };
  }

  /**
   * Serbest yareni verilen yöne doğru iter: darbenin geri savurması. Hızı
   * sonraki karelerde kendiliğinden söner.
   */
  savrul(yonX: number, yonZ: number, hiz: number): void {
    if (this.durum !== "serbest") return;
    this.hizX = yonX * hiz;
    this.hizZ = yonZ * hiz;
  }

  /** Serbest yaren dururken bu noktaya bakar; `govdeyle` verilirse gövdesini de hemen çevirir. */
  yuzunuDon(x: number, z: number, govdeyle = false): void {
    this.bakis = { x, z, govdeyle };
  }

  /** Yareni engellere bakmadan verilen yere koyar. */
  isinla(x: number, z: number): void {
    this.x = x;
    this.z = z;
    this.hizX = 0;
    this.hizZ = 0;
    this.hiz = 0;
    this.model.kok.position.set(x, this.zemin() + this.yukseklik + this.irtifa, z);
  }

  /** Yaren bayılır: yan yatar, kıpırdamaz. */
  bayil(): void {
    this.baygin = true;
    this.model.bayilt(true);
  }

  /** Bayılan yaren ayağa kalkar. */
  ayil(): void {
    this.baygin = false;
    this.model.bayilt(false);
  }

  /** Yareni sahneden kaldırır. */
  kaldir(): void {
    this.kucukModel.kaldir();
    this.alfaModel?.kaldir();
  }

  /** Yareni bir kare ilerletir. */
  guncelle(dt: number, lider: Lider): void {
    if (dt <= 0 || !this.etkin) return;
    if (this.tur.alfa && !this.alfaModel) this.alfayiHazirla(this.tur.alfa);

    // Evrilen yaren yeni boyuna ağır ağır büyür.
    const hedefBoy = kademe(this.birey.tur, this.birey.seviye).boy;
    if (Math.abs(hedefBoy - this.kademeBoyu) > 0.002) {
      const sira = kademeSirasi(this.birey.tur, this.birey.seviye);
      this.kucukModel.bicimle(sira);
      this.alfaModel?.bicimle(sira);
      this.kademeBoyu += (hedefBoy - this.kademeBoyu) * yumusatma(2.5, dt);
      this.olcegiUygula();
    }
    if (this.gecis < 1) {
      this.gecis = Math.min(1, this.gecis + dt / DONUSUM_SURESI);
      this.olcegiUygula();
    }

    if (this.baygin) {
      this.hiz = 0;
      this.hizX = 0;
      this.hizZ = 0;
      this.niyet = null;
      this.bakis = null;
      this.model.basBakisi = 0;
    } else if (this.durum === "takip") this.takipEt(dt, lider);
    else if (this.durum === "iniyor") this.minderdenIn(dt, lider);
    else if (this.durum === "serbest") this.serbestYuru(dt);
    else if (this.durum === "binek") this.binekYuru(dt);
    else if (this.durum === "bekliyor") this.bekle(dt, lider);

    const kok = this.model.kok;
    if (this.durum === "salda") {
      // Yerini sal belirler; yaren güvertede durup çevresine bakınır.
      this.hiz = 0;
      this.model.basBakisi = Math.sin(deniz.zaman * 0.5) * 0.7;
      this.model.ucuyor = false;
      this.model.canlandir(dt, 0);
      return;
    }
    kok.position.x = this.x;
    kok.position.z = this.z;
    // Uçan yaren havalanır ve iner; yabanda yüksekten, eğitmeninin yanında ve dövüşte alçaktan uçar.
    if (this.durum === "binek") {
      this.irtifa += (this.binekIrtifasi - this.irtifa) * yumusatma(3.5, dt);
      this.model.ucuyor = this.tur.yasam === "hava" && this.irtifa > 0.4;
    } else if (this.tur.yasam === "hava") {
      const havada = !this.baygin && (this.durum === "serbest" || this.durum === "takip");
      const yuksekten = this.durum === "serbest" && !this.alcakUcus;
      const hedefIrtifa = havada ? (yuksekten ? (this.tur.ucus ?? 3) : ALCAK_UCUS) : 0;
      this.irtifa += (hedefIrtifa - this.irtifa) * yumusatma(this.baygin ? 5 : 1.8, dt);
      this.model.ucuyor = this.irtifa > 0.2;
    }
    // Havaya savrulan yaren yayını çizip yere çarpar.
    this.inisHizi = 0;
    const oncekiSavrulma = this.savrulma;
    if (this.dikeyHiz !== 0 || this.savrulma > 0) {
      this.dikeyHiz -= YERCEKIMI * dt;
      this.savrulma += this.dikeyHiz * dt;
      if (this.savrulma <= 0) {
        this.inisHizi = -this.dikeyHiz;
        this.savrulma = 0;
        this.dikeyHiz = 0;
      }
    }
    const hedefY = this.zemin() + this.yukseklik + this.irtifa;
    const taban = kok.position.y - oncekiSavrulma;
    // Uçan binek araziyi yumuşak izler; tepeler sarsmaz.
    const oturma = this.durum === "iniyor" ? 1 : yumusatma(this.durum === "binek" && this.irtifa > 2 ? 5 : 22, dt);
    kok.position.y = taban + (hedefY - taban) * oturma + this.savrulma;
    this.model.yorgunluk = this.baygin ? 0 : kistir((0.4 - canOrani(this.birey)) / 0.35, 0, 1);
    kok.rotation.y = this.yon;
    this.model.canlandir(dt, this.hiz);
  }

  private zemin(): number {
    const arazi = this.dunya.arazi.yukseklik(this.x, this.z);
    // Deniz yareni suda sırtı dışarıda yüzer; uçan yaren suyun üstünde kalır.
    if (this.tur.yasam === "su") return Math.max(arazi, deniz.yuzey(this.x, this.z, SU_SEVIYESI - arazi) - this.gorunum.boy * this.olcek * 0.52);
    if (this.tur.yasam === "hava") return Math.max(arazi, SU_SEVIYESI);
    return Math.max(arazi, SU_SEVIYESI - 0.3);
  }

  /** Yarenin takılabileceği engeller; yüksekten uçan hiçbirine takılmaz. */
  private get engeller(): EngelIzgarasi {
    return this.irtifa > (this.durum === "binek" ? BINEK_ENGEL_USTU : ENGEL_USTU) ? BOS_ENGELLER : this.dunya.engeller;
  }

  /** Lidere doğru olan yön açısı. */
  private lidereYon(lider: Lider): number {
    return Math.atan2(lider.x - this.x, lider.z - this.z);
  }

  private bekle(dt: number, lider: Lider): void {
    this.hiz = 0;
    const uzaklik = Math.hypot(lider.x - this.x, lider.z - this.z);
    // Yaklaşana önce başını, iyice yaklaşınca gövdesini çevirir.
    const hedefYon = uzaklik < 3.5 ? this.lidereYon(lider) : this.beklemeYonu;
    this.yon += aciFarki(hedefYon, this.yon) * yumusatma(3, dt);
    this.model.basBakisi = uzaklik < 6.5 ? aciFarki(this.lidereYon(lider), this.yon) : 0;
  }

  /** Dışarıdan verilen niyete göre yürür; niyet yoksa yavaşlayıp durur. */
  private serbestYuru(dt: number): void {
    const niyet = this.niyet;
    const bakis = this.bakis;
    this.niyet = null;
    this.bakis = null;

    let yonX = 0;
    let yonZ = 0;
    let hedefHiz = 0;
    if (niyet) {
      const dx = niyet.x - this.x;
      const dz = niyet.z - this.z;
      const uzaklik = Math.hypot(dx, dz);
      if (uzaklik > 0.08) {
        yonX = dx / uzaklik;
        yonZ = dz / uzaklik;
        // Hedefe yaklaşırken yavaşlar ki üstünden geçip geri dönmesin.
        hedefHiz = Math.min(niyet.hiz, uzaklik * 5);
      }
    }
    // Ayağı yerden kesilen yaren havada yön değiştiremez; darbenin hızıyla savrulmayı sürdürür.
    const ucuyor = this.savrulma > 0.02 || this.dikeyHiz > 0;
    const ivme = yumusatma(ucuyor ? HAVA_SURTUNMESI : hedefHiz > 0 ? 9 : 13, dt);
    this.hizX += (yonX * hedefHiz - this.hizX) * ivme;
    this.hizZ += (yonZ * hedefHiz - this.hizZ) * ivme;

    if (Math.hypot(this.hizX, this.hizZ) > 0.02) {
      const varilan = hareketCozumle(
        this.dunya.arazi,
        this.engeller,
        this.x,
        this.z,
        this.x + this.hizX * dt,
        this.z + this.hizZ * dt,
        this.yaricap,
        this.sinir,
      );
      this.hiz = Math.hypot(varilan.x - this.x, varilan.z - this.z) / dt;
      this.x = varilan.x;
      this.z = varilan.z;
    } else {
      this.hiz = 0;
    }

    const bakisYonu = bakis ? Math.atan2(bakis.x - this.x, bakis.z - this.z) : null;
    if (bakisYonu !== null && bakis?.govdeyle) {
      this.yon += aciFarki(bakisYonu, this.yon) * yumusatma(12, dt);
      this.model.basBakisi = 0;
    } else if (this.hiz > 0.25) {
      this.yon += aciFarki(Math.atan2(this.hizX, this.hizZ), this.yon) * yumusatma(10, dt);
      this.model.basBakisi = 0;
    } else if (bakisYonu !== null) {
      // Önce başını çevirir; çok yana kalıyorsa gövdesini de döndürür.
      const fark = aciFarki(bakisYonu, this.yon);
      this.model.basBakisi = fark;
      if (Math.abs(fark) > 0.7) this.yon += fark * yumusatma(4, dt);
    } else {
      this.model.basBakisi = 0;
    }
  }

  /** Sırtındaki eğitmenin istediği yöne koşar, yüzer ya da uçar. */
  private binekYuru(dt: number): void {
    const { x, z, hizli, dikey } = this.surus;
    const ucar = this.tur.yasam === "hava";
    const hedefHiz = binekHizi(this.tur, ozellikler(this.birey.tur, this.birey.seviye).hiz, hizli);
    const istek = Math.hypot(x, z) > 0.05;
    // İri gövde ağır hızlanır, ağır durur.
    const ivme = yumusatma(istek ? (ucar ? 1.8 : 3) : ucar ? 1.3 : 4, dt);
    this.hizX += (x * hedefHiz - this.hizX) * ivme;
    this.hizZ += (z * hedefHiz - this.hizZ) * ivme;
    const varilan = hareketCozumle(
      this.dunya.arazi,
      this.engeller,
      this.x,
      this.z,
      this.x + this.hizX * dt,
      this.z + this.hizZ * dt,
      Math.min(1.1, this.yaricap),
      this.sinir,
    );
    this.hiz = Math.hypot(varilan.x - this.x, varilan.z - this.z) / dt;
    // Engele dayanan binek hızını kaybeder.
    if (this.hiz < Math.hypot(this.hizX, this.hizZ) * 0.5) {
      this.hizX *= 1 - yumusatma(6, dt);
      this.hizZ *= 1 - yumusatma(6, dt);
    }
    this.x = varilan.x;
    this.z = varilan.z;

    let donus = 0;
    if (this.hiz > 0.4) {
      donus = aciFarki(Math.atan2(this.hizX, this.hizZ), this.yon);
      this.yon += donus * yumusatma(ucar ? 4 : 7, dt);
    }
    if (ucar) this.binekIrtifasi = kistir(this.binekIrtifasi + dikey * DIKEY_HIZ * dt, ALCAK_UCUS, AZAMI_IRTIFA);
    // Dönerken içeri yatar, yükselirken burnunu kaldırır.
    const model = this.model;
    const hizOrani = kistir(this.hiz / hedefHiz, 0, 1);
    model.yalpa += (kistir(-donus * 1.1, -0.55, 0.55) * hizOrani * (ucar ? 1 : 0.25) - model.yalpa) * yumusatma(4, dt);
    const yunus = ucar ? kistir((this.binekIrtifasi - this.irtifa) * 0.12, -0.4, 0.4) - hizOrani * 0.06 : 0;
    model.burun += (yunus - model.burun) * yumusatma(4, dt);
    model.basBakisi = 0;
  }

  private minderdenIn(dt: number, lider: Lider): void {
    const inis = this.inis;
    if (!inis) {
      this.durum = "takip";
      return;
    }
    inis.sure += dt;
    const t = Math.min(1, inis.sure / INIS_SURESI);
    this.x = inis.x0 + (inis.x1 - inis.x0) * t;
    this.z = inis.z0 + (inis.z1 - inis.z0) * t;
    // Yay çizerek iner: yükseklik sıfıra düşerken ortada küçük bir sıçrama.
    this.yukseklik = inis.y0 * (1 - t) + Math.sin(t * Math.PI) * 0.28;
    this.hiz = Math.hypot(inis.x1 - inis.x0, inis.z1 - inis.z0) / INIS_SURESI;
    this.yon += aciFarki(this.lidereYon(lider), this.yon) * yumusatma(12, dt);
    this.model.basBakisi = 0;
    if (t >= 1) {
      this.yukseklik = 0;
      this.inis = null;
      this.durum = "takip";
    }
  }

  private takipEt(dt: number, lider: Lider): void {
    this.iz.liderKonumu(lider.x, lider.z);

    if (Math.hypot(lider.x - this.x, lider.z - this.z) > ISINLANMA_MESAFESI) {
      this.liderinYaninaIsinlan(lider);
      return;
    }
    const lidereUzaklik = Math.hypot(lider.x - this.x, lider.z - this.z);
    const gorusAcik = !this.dunya.engeller.parcaKesiyorMu(this.x, this.z, lider.x, lider.z);
    const hedef = this.iz.hedef(this.x, this.z, gorusAcik);
    let yonX = 0;
    let yonZ = 0;
    let hedefHiz = 0;
    // Yüzen ve uçan yaren, yelken açmış salın hızına da yetişir.
    const azamiHiz = this.tur.yasam === "su" || this.tur.yasam === "hava" ? KOSU_HIZI * YELKENE_YETISME : KOSU_HIZI;
    if (hedef) {
      const dx = hedef.x - this.x;
      const dz = hedef.z - this.z;
      const uzaklik = Math.hypot(dx, dz) || 1;
      yonX = dx / uzaklik;
      yonZ = dz / uzaklik;
      // Ara açıldıkça hızlanır, lidere yaklaştıkça yavaşlar; böylece liderin
      // temposuna kendiliğinden uyar. İz çok uzadıysa koşarak yetişir.
      hedefHiz =
        this.iz.uzunluk > KOSMA_IZ_UZUNLUGU
          ? azamiHiz
          : kistir((lidereUzaklik - RAHAT_ARALIK) * ARALIK_KAZANCI, EN_DUSUK_HIZ, azamiHiz);
    }

    const ivme = yumusatma(hedef ? 10 : 14, dt);
    this.hizX += (yonX * hedefHiz - this.hizX) * ivme;
    this.hizZ += (yonZ * hedefHiz - this.hizZ) * ivme;

    const varilan = hareketCozumle(
      this.dunya.arazi,
      this.engeller,
      this.x,
      this.z,
      this.x + this.hizX * dt,
      this.z + this.hizZ * dt,
      this.yaricap,
      this.sinir,
    );
    this.hiz = Math.hypot(varilan.x - this.x, varilan.z - this.z) / dt;
    this.x = varilan.x;
    this.z = varilan.z;

    // Bir engele takılıp kaldıysa izdeki sıradaki noktaya geçer; olmuyorsa ışınlanır.
    if (hedef && this.hiz < hedefHiz * 0.25) {
      this.takilmaSuresi += dt;
      if (this.takilmaSuresi > 0.7) {
        this.takilmaSuresi = 0;
        this.atlananNokta++;
        if (this.atlananNokta > 6) this.liderinYaninaIsinlan(lider);
        else this.iz.noktaAtla();
      }
    } else {
      this.takilmaSuresi = 0;
      if (this.hiz > 1) this.atlananNokta = 0;
    }

    if (this.hiz > 0.3) {
      this.yon += aciFarki(Math.atan2(this.hizX, this.hizZ), this.yon) * yumusatma(12, dt);
      this.model.basBakisi = 0;
    } else if (!hedef) {
      // Dururken liderine bakar.
      this.model.basBakisi = aciFarki(this.lidereYon(lider), this.yon);
      if (Math.abs(this.model.basBakisi) > 1) {
        this.yon += aciFarki(this.lidereYon(lider), this.yon) * yumusatma(4, dt);
      }
    }
  }

  private liderinYaninaIsinlan(lider: Lider): void {
    const yer = this.dunya.engeller.cozumle(lider.x + 1.2 + this.yaricap, lider.z, this.yaricap);
    this.x = yer.x;
    this.z = yer.z;
    this.hizX = 0;
    this.hizZ = 0;
    this.hiz = 0;
    this.takilmaSuresi = 0;
    this.atlananNokta = 0;
    this.iz.sifirla();
    this.model.kok.position.y = this.zemin() + this.irtifa;
  }
}
