import { FreeCamera, Vector3, type Scene } from "@babylonjs/core";
import { SU_SEVIYESI, type Arazi } from "../dunya/arazi";
import { dovusEgimi, dovusYonu, kadrajOlc, yanAcisi, type KadrajGovdesi, type Mercek } from "../kurallar/kadraj";
import { aciFarki, kistir, yumusatma } from "./matematik";

/** Oyun başladığında kameranın eğitmene uzaklığı (metre). */
export const OYUN_MESAFESI = 6.5;
const EN_YAKIN = 2.6;
/** Bundan yakındaki yüzeyler çizilmez (metre). */
const EN_YAKIN_CIZIM = 0.15;
const EN_UZAK = 12;
/** Kameranın baktığı nokta, hedefin ayaklarından bu kadar yukarıdadır. */
const ODAK_YUKSEKLIGI = 1.45;
/** Olağan görüş açısı (radyan). */
const GORUS_ACISI = 0.95;
/** Bir ana vurgu yapılırken görüş açısı bu kadar daralır; kamera o ana yaklaşmış gibi olur. */
const VURGU_DARALMASI = 0.2;

/** Binekte giderken tekerlekle gidilebilecek en uzak mesafe (metre). */
const BINEK_EN_UZAK = 24;
/** En hızlı giderken görüş açısının ne kadar genişlediği (radyan). */
const HIZ_ACILMASI = 0.22;

/** Oyuncu fareyi bıraktıktan bu kadar sonra kamera dövüşü yeniden kendi çerçeveler (saniye). */
const FARE_MOLASI = 3;
/** Dövüşe hangi yandan bakılacağı bu kadar arayla yeniden tartılır (saniye). */
const YON_ARALIGI = 0.5;
/** Dövüşte tepe araya girerse kameranın en çok ne kadar yükseleceği (radyan). */
const AZAMI_EGIM_EKI = 0.6;

/** Süren dövüşün kamerada kaplayacağı yer. */
export interface DovusKadraji {
  /** Ekrana sığdırılacak iki yaren: bizimki ve rakip. */
  govdeler: readonly [KadrajGovdesi, KadrajGovdesi];
  /** Eğitmen duruyorsa kamera kendiliğinden dönebilir; yürürken yön tuşları şaşmasın. */
  donebilir: boolean;
  /** Verilen yer ile dövüş arasına ağaç, kaya, tepe ya da eğitmenin ne kadar girdiği: 0 açık, 1 kapalı. */
  engelli: (x: number, y: number, z: number) => number;
}

/** Oyuncunun kamerasının yerine geçen kısa bir sinema çekimi. */
export interface Cekim {
  /** Bakılan nokta; her karede yeniden sorulur. */
  odak: () => { x: number; y: number; z: number };
  /** Kameranın, odağa göre durduğu yatay yön (radyan) ve saniyede ne kadar döndüğü. */
  aci: number;
  donus: number;
  /** Kameranın odağa göre yükselme açısı (radyan). */
  egim: number;
  uzaklik: number;
  /** Saniyede ne kadar yaklaştığı (metre). */
  yaklasma: number;
  /** Çekimin gerçek süresi (saniye). */
  sure: number;
}

/**
 * Hedefi arkasından izleyen üçüncü şahıs kamerası. Fareyle çevrilir,
 * tekerlekle yaklaşır; araziye gömülmemek için gerektiğinde öne gelir.
 */
export class TakipKamerasi {
  readonly kamera: FreeCamera;
  /** Yatay açı (radyan); 0 iken kamera +Z yönüne bakar. */
  sapma = 0;
  /** Dikey açı (radyan); büyüdükçe kamera yukarıdan bakar. */
  egim = 0.32;

  /**
   * Bakış noktasının sağa kayması istenen miktar (metre). Tabletle tararken
   * eğitmen ekranın ortasından çekilir ki imlecin önü açık kalsın.
   */
  yanKayma = 0;
  private suankiYanKayma = 0;

  private mesafe = OYUN_MESAFESI;
  private istenenMesafe = OYUN_MESAFESI;
  private readonly odak = new Vector3();
  private odakHazir = false;
  /** Süren sarsıntının şiddeti (metre); kendiliğinden söner. */
  private sarsinti = 0;
  private sarsintiZamani = 0;
  /** Vurgulanan an: kamera bir süre o noktaya doğru kayar ve yaklaşır. */
  private readonly vurgu = { x: 0, y: 0, z: 0, kalan: 0, agirlik: 0, kayma: 0.55, daralma: VURGU_DARALMASI };

  /** Süren sinema çekimi, geçen süresi ve oyuncu kamerasının yerini ne kadar aldığı (0–1). */
  private cekim: Cekim | null = null;
  private cekimSuresi = 0;
  private cekimAgirligi = 0;
  private readonly cekimOdagi = new Vector3();
  private readonly cekimKonumu = new Vector3();
  private readonly bakis = new Vector3();

  /** Süren dövüşün kadrajı; dövüş yokken null. */
  dovusKadraji: DovusKadraji | null = null;
  private readonly sonKadraj = { x: 0, y: 0, z: 0, uzaklik: 0 };
  private kadrajAgirligi = 0;
  private fareMolasi = 0;
  /** Dövüşe bakılan yön ve onun yeniden seçilmesine kalan süre. */
  private dovusSapmasi: number | null = null;
  private yonSayaci = 0;
  /** Araya tepe girince eklenen yükselme. */
  private egimEki = 0;
  /** Dövüşten önceki yükselme; oyuncu fareye dokunmadıysa dövüş bitince ona dönülür. */
  private oncekiEgim: number | null = null;

  /** Binekte bakış noktasının yüksekliği; yaya iken null. */
  private binekYuksekligi: number | null = null;
  private odakYuksekligi = ODAK_YUKSEKLIGI;
  private yayaMesafesi = OYUN_MESAFESI;
  /** Bineğin hızının azamiye oranı (0–1); görüş açısını genişletir. */
  hizOrani = 0;

  constructor(sahne: Scene) {
    this.kamera = new FreeCamera("kamera", new Vector3(0, 6, -10), sahne);
    this.kamera.minZ = EN_YAKIN_CIZIM;
    this.kamera.maxZ = 1400;
    this.kamera.fov = GORUS_ACISI;
    sahne.activeCamera = this.kamera;
  }

  /** Fare hareketiyle kamerayı çevirir (piksel cinsinden). */
  dondur(fareX: number, fareY: number): void {
    if (fareX !== 0 || fareY !== 0) {
      this.fareMolasi = FARE_MOLASI;
      if (!this.dovusKadraji) this.oncekiEgim = null;
    }
    this.sapma += fareX * 0.0026;
    this.egim = kistir(this.egim + fareY * 0.0022, -0.2, 1.25);
  }

  /** Tekerlek adımıyla yaklaşır ya da uzaklaşır. */
  yaklastir(tekerAdimi: number): void {
    const binekte = this.binekYuksekligi !== null;
    this.istenenMesafe = kistir(
      this.istenenMesafe + tekerAdimi * (binekte ? 1.4 : 0.8),
      EN_YAKIN,
      binekte ? BINEK_EN_UZAK : EN_UZAK,
    );
  }

  /** Kameranın hedefe olması istenen uzaklığı (metre). */
  get mesafeHedefi(): number {
    return this.istenenMesafe;
  }

  /** Kameranın hedefe uzaklığını doğrudan belirler (metre). */
  mesafeAyarla(mesafe: number): void {
    this.istenenMesafe = kistir(mesafe, EN_YAKIN, EN_UZAK);
  }

  /** Bineğe göre çerçeveler: iri binek ekrana sığsın diye kamera açılır ve yükselir; null eski haline döndürür. */
  binekAyarla(ayar: { yukseklik: number; uzaklik: number } | null): void {
    if (ayar) {
      if (this.binekYuksekligi === null) this.yayaMesafesi = this.istenenMesafe;
      this.binekYuksekligi = ayar.yukseklik;
      this.istenenMesafe = Math.min(BINEK_EN_UZAK, ayar.uzaklik);
    } else if (this.binekYuksekligi !== null) {
      this.binekYuksekligi = null;
      this.hizOrani = 0;
      this.istenenMesafe = this.yayaMesafesi;
    }
  }

  /** Kısa bir sinema çekimi başlatır; bitince kamera yumuşakça oyuncuya döner. */
  cek(cekim: Cekim): void {
    const odak = cekim.odak();
    // Süren çekimden yenisine geçerken bakış noktası sıçramasın.
    if (!this.cekim || this.cekimAgirligi < 0.05) this.cekimOdagi.set(odak.x, odak.y, odak.z);
    this.cekim = cekim;
    this.cekimSuresi = 0;
  }

  /** Sinema çekimi sürüyor mu. */
  get cekimde(): boolean {
    return this.cekim !== null;
  }

  /** Çekimi bitirir; dövüş yarıda kesilince çağrılır. */
  cekimiKes(): void {
    this.cekim = null;
  }

  /**
   * Kamerayı sarsar: darbelerin ağırlığını hissettirir.
   * @param siddet Sarsıntının en büyük kayması (metre); süren daha güçlü bir sarsıntı korunur.
   */
  sars(siddet: number): void {
    this.sarsinti = Math.max(this.sarsinti, siddet);
  }

  /**
   * Bir anı vurgular: kamera verilen süre boyunca o noktaya doğru kayar ve
   * görüş açısını daraltarak yaklaşır, sonra yumuşakça eski yerine döner.
   * @param kayma Bakış noktasının o ana ne kadar kayacağı: 0 hiç, 1 tam üstüne.
   * @param daralma Görüş açısının ne kadar daralacağı (radyan).
   */
  vurgula(x: number, y: number, z: number, sure: number, kayma = 0.55, daralma = VURGU_DARALMASI): void {
    const vurgu = this.vurgu;
    vurgu.x = x;
    vurgu.y = y;
    vurgu.z = z;
    vurgu.kalan = sure;
    vurgu.kayma = kayma;
    vurgu.daralma = daralma;
  }

  /** Belirleyici bir an vurgulanıyor mu (dövüşün hafif çerçevelemesi sayılmaz). */
  get vurguSuruyor(): boolean {
    return this.vurgu.kalan > 0.3;
  }

  /** Kameranın olağan görüş açısı ile ekranın en boy oranı; çekim uzaklıkları buna göre hesaplanır. */
  get mercek(): Mercek {
    return { gorusAcisi: GORUS_ACISI, enBoy: this.kamera.getEngine().getAspectRatio(this.kamera) };
  }

  /** Kameranın yatay düzlemde baktığı yön; hareket tuşları buna göre yorumlanır. */
  ileri(): { x: number; z: number } {
    return { x: Math.sin(this.sapma), z: Math.cos(this.sapma) };
  }

  /** Kamerayı hedefin (ayak noktası) arkasına yerleştirir. */
  guncelle(dt: number, hedefX: number, hedefY: number, hedefZ: number, arazi: Arazi): void {
    const takip = this.odakHazir ? yumusatma(14, dt) : 1;
    this.odakHazir = true;

    // Vurgulanan an sürerken bakış noktası hedefle o an arasına kayar.
    const vurgu = this.vurgu;
    vurgu.kalan = Math.max(0, vurgu.kalan - dt);
    vurgu.agirlik += ((vurgu.kalan > 0 ? 1 : 0) - vurgu.agirlik) * yumusatma(vurgu.kalan > 0 ? 9 : 3.5, dt);
    const kayma = vurgu.agirlik * vurgu.kayma;
    this.suankiYanKayma += (this.yanKayma - this.suankiYanKayma) * yumusatma(9, dt);
    const yan = this.suankiYanKayma;
    this.odakYuksekligi += ((this.binekYuksekligi ?? ODAK_YUKSEKLIGI) - this.odakYuksekligi) * yumusatma(4, dt);
    this.kadrajiGuncelle(dt);
    // Dövüş sürerken bakış noktası eğitmenden dövüşenlerin ortasına taşınır.
    const kadraj = this.kadrajAgirligi;
    hedefX += (this.sonKadraj.x - hedefX) * kadraj;
    hedefZ += (this.sonKadraj.z - hedefZ) * kadraj;
    const ayakta = hedefY + this.odakYuksekligi;
    const odakY = ayakta + (this.sonKadraj.y - ayakta) * kadraj;
    const bakisX = hedefX + (vurgu.x - hedefX) * kayma + Math.cos(this.sapma) * yan;
    const bakisY = odakY + (vurgu.y - odakY) * kayma + yan * 0.25;
    const bakisZ = hedefZ + (vurgu.z - hedefZ) * kayma - Math.sin(this.sapma) * yan;
    this.kamera.fov += (GORUS_ACISI +
        HIZ_ACILMASI * this.hizOrani * this.hizOrani -
        vurgu.daralma * vurgu.agirlik * (1 - this.cekimAgirligi) -
        this.kamera.fov) *
      yumusatma(this.hizOrani > 0 ? 3 : 10, dt);

    this.odak.x += (bakisX - this.odak.x) * takip;
    this.odak.y += (bakisY - this.odak.y) * takip;
    this.odak.z += (bakisZ - this.odak.z) * takip;

    // Odaktan kameraya doğru birim yön.
    const yatay = Math.cos(this.egim);
    const yonX = -Math.sin(this.sapma) * yatay;
    const yonY = Math.sin(this.egim);
    const yonZ = -Math.cos(this.sapma) * yatay;

    // Odaktan dışarı doğru yürüyerek araziye girilen ilk noktayı bul.
    const istenen = this.istenenMesafe + this.kadrajMesafesi();
    let izinli = istenen;
    const adimSayisi = 16;
    for (let i = 1; i <= adimSayisi; i++) {
      const d = (istenen * i) / adimSayisi;
      // Dövüşte bakış noktası yere yakındır; pay kameraya yaklaştıkça açılır ki küçükler engel sayılmasın.
      const pay = this.dovusKadraji ? (0.4 * i) / adimSayisi - 0.1 : 0.4;
      const zemin = this.zemin(arazi, this.odak.x + yonX * d, this.odak.z + yonZ * d) + pay;
      if (this.odak.y + yonY * d < zemin) {
        izinli = Math.max(1.2, (istenen * (i - 1)) / adimSayisi);
        break;
      }
    }
    // Dövüşte öne gelmek yarenleri kadrajdan çıkarır; kamera önce yükselerek tepeyi aşmayı dener.
    const tepeVar = this.dovusKadraji !== null && izinli < istenen * 0.92;
    this.egimEki += ((tepeVar ? AZAMI_EGIM_EKI : 0) - this.egimEki) * yumusatma(tepeVar ? 1.6 : 0.25, dt);
    if (this.dovusKadraji) izinli = Math.max(izinli, istenen * 0.7);
    // Engel çıkınca hızla öne gel, engel kalkınca yavaşça geri açıl.
    this.mesafe += (izinli - this.mesafe) * yumusatma(izinli < this.mesafe ? 30 : 5, dt);

    const konum = this.kamera.position;
    konum.x = this.odak.x + yonX * this.mesafe;
    konum.y = this.odak.y + yonY * this.mesafe;
    konum.z = this.odak.z + yonZ * this.mesafe;
    this.bakis.copyFrom(this.odak);
    this.cekimiKat(dt, arazi, konum);
    if (this.sarsinti > 0.002) {
      // Birbirine uymayan üç dalga, düzensiz bir titreme verir.
      this.sarsintiZamani += dt;
      const t = this.sarsintiZamani;
      konum.x += Math.sin(t * 83) * this.sarsinti;
      konum.y += Math.sin(t * 97 + 1.3) * this.sarsinti * 0.8;
      konum.z += Math.sin(t * 71 + 2.1) * this.sarsinti;
      this.sarsinti *= Math.exp(-dt * 9);
    } else {
      this.sarsinti = 0;
    }
    konum.y = Math.max(konum.y, this.zemin(arazi, konum.x, konum.z) + 0.3);
    this.kamera.setTarget(this.bakis);
    this.onuAc(dt, arazi, konum);
  }

  /**
   * Dövüşte kameranın burnunun dibindeki yaprak, dal ve çalıları çizdirmez.
   * Kesme uzaklığı, ekranın altında görünen ilk toprak parçasına kadar açılır.
   */
  private onuAc(dt: number, arazi: Arazi, konum: Vector3): void {
    let yakin = EN_YAKIN_CIZIM;
    if (this.dovusKadraji || this.cekimAgirligi > 0.5) {
      const uzak = Vector3.Distance(konum, this.bakis);
      const asagi = Math.asin(kistir((konum.y - this.bakis.y) / Math.max(0.1, uzak), -1, 1)) + this.kamera.fov / 2;
      const yukseklik = konum.y - this.zemin(arazi, konum.x, konum.z);
      const toprak = (yukseklik / Math.max(0.12, Math.sin(Math.max(0, asagi)))) * Math.cos(this.kamera.fov / 2);
      yakin = kistir(toprak * 0.75, EN_YAKIN_CIZIM, uzak * 0.45);
    }
    const suan = this.kamera.minZ;
    // Kapanırken beklenmez: yanından geçilen yer kesik görünmesin.
    this.kamera.minZ = yakin < suan ? yakin : suan + (yakin - suan) * yumusatma(6, dt);
  }

  /** Dövüş kadrajını yumuşakça açıp kapatır; kamerayı iki yareni de gösteren yöne çevirir. */
  private kadrajiGuncelle(dt: number): void {
    const kadraj = this.dovusKadraji;
    this.fareMolasi = Math.max(0, this.fareMolasi - dt);
    this.kadrajAgirligi += ((kadraj ? 1 : 0) - this.kadrajAgirligi) * yumusatma(kadraj ? 3.2 : 2.4, dt);
    if (!kadraj) {
      this.dovusSapmasi = null;
      this.yonSayaci = 0;
      if (this.oncekiEgim !== null) {
        this.egim += (this.oncekiEgim - this.egim) * yumusatma(2, dt);
        if (Math.abs(this.oncekiEgim - this.egim) < 0.01) this.oncekiEgim = null;
      }
      return;
    }
    const [bizim, rakip] = kadraj.govdeler;
    this.oncekiEgim ??= this.egim;
    this.yonSayaci -= dt;
    if (this.fareMolasi <= 0) {
      const egim = dovusEgimi(2 * Math.max(bizim.yariBoy, rakip.yariBoy)) + this.egimEki;
      if (kadraj.donebilir && this.yonSayaci <= 0) {
        this.yonSayaci = YON_ARALIGI;
        const eksen = Math.atan2(rakip.x - bizim.x, rakip.z - bizim.z);
        // Kamera yerinde bakılan yöne bağlı kalır ki iki yan arasında gidip gelmesin.
        this.dovusSapmasi = dovusYonu(eksen, yanAcisi(bizim.yariBoy, rakip.yariBoy), this.dovusSapmasi ?? this.sapma, (sapma) => {
          const yer = kadrajOlc(kadraj.govdeler, sapma, egim, this.mercek);
          const yatay = Math.cos(egim) * yer.uzaklik;
          return kadraj.engelli(yer.x - Math.sin(sapma) * yatay, yer.y + Math.sin(egim) * yer.uzaklik, yer.z - Math.cos(sapma) * yatay);
        });
      }
      if (kadraj.donebilir && this.dovusSapmasi !== null) {
        const fark = aciFarki(this.dovusSapmasi, this.sapma);
        if (Math.abs(fark) > 0.02) this.sapma += fark * yumusatma(this.kadrajAgirligi < 0.9 ? 2.6 : 1.3, dt);
      }
      this.egim += (egim - this.egim) * yumusatma(1.8, dt);
    } else this.dovusSapmasi = null;

    const olcu = kadrajOlc(kadraj.govdeler, this.sapma, this.egim, this.mercek);
    const son = this.sonKadraj;
    // Dövüş yeni başladıysa eski dövüşün yerinden kayarak gelinmesin.
    const yeni = this.kadrajAgirligi < 0.12;
    const takip = yeni ? 1 : yumusatma(5, dt);
    son.x += (olcu.x - son.x) * takip;
    son.y += (olcu.y - son.y) * takip;
    son.z += (olcu.z - son.z) * takip;
    // Açılmak yaklaşmaktan hızlıdır: kimse kadrajın dışında kalmasın.
    son.uzaklik += (olcu.uzaklik - son.uzaklik) * (yeni ? 1 : yumusatma(olcu.uzaklik > son.uzaklik ? 5 : 1.6, dt));
  }

  /** Dövüşenlerin ekrana sığması için kameranın ne kadar geri çekileceği (metre; eksi ise yaklaşır). */
  private kadrajMesafesi(): number {
    if (this.kadrajAgirligi < 0.01) return 0;
    // Tekerlekle verilen yakınlık dövüşte de sayılır, ama yarı etkiyle.
    const tercih = (this.istenenMesafe - OYUN_MESAFESI) * 0.5;
    return (Math.max(EN_YAKIN, this.sonKadraj.uzaklik + tercih) - this.istenenMesafe) * this.kadrajAgirligi;
  }

  /** Süren sinema çekimini oyuncu kamerasının üstüne ağırlığınca bindirir. */
  private cekimiKat(dt: number, arazi: Arazi, konum: Vector3): void {
    const cekim = this.cekim;
    if (cekim) {
      this.cekimSuresi += dt;
      const t = this.cekimSuresi;
      const odak = cekim.odak();
      const takip = yumusatma(9, dt);
      this.cekimOdagi.x += (odak.x - this.cekimOdagi.x) * takip;
      this.cekimOdagi.y += (odak.y - this.cekimOdagi.y) * takip;
      this.cekimOdagi.z += (odak.z - this.cekimOdagi.z) * takip;
      const aci = cekim.aci + cekim.donus * t;
      const uzaklik = Math.max(1.4, cekim.uzaklik - cekim.yaklasma * t);
      const yatay = Math.cos(cekim.egim) * uzaklik;
      const x = this.cekimOdagi.x + Math.sin(aci) * yatay;
      const z = this.cekimOdagi.z + Math.cos(aci) * yatay;
      const y = Math.max(this.cekimOdagi.y + Math.sin(cekim.egim) * uzaklik, this.zemin(arazi, x, z) + 0.45);
      // Yeni açıya kayarak geçilir; ilk çekimde ağırlık zaten sıfırdan başlar.
      const gecis = this.cekimAgirligi < 0.05 ? 1 : yumusatma(8, dt);
      this.cekimKonumu.x += (x - this.cekimKonumu.x) * gecis;
      this.cekimKonumu.y += (y - this.cekimKonumu.y) * gecis;
      this.cekimKonumu.z += (z - this.cekimKonumu.z) * gecis;
      if (t >= cekim.sure) this.cekim = null;
    }
    this.cekimAgirligi += ((this.cekim ? 1 : 0) - this.cekimAgirligi) * yumusatma(this.cekim ? 9 : 5, dt);
    if (this.cekimAgirligi < 0.004) {
      this.cekimAgirligi = 0;
      return;
    }
    Vector3.LerpToRef(konum, this.cekimKonumu, this.cekimAgirligi, konum);
    Vector3.LerpToRef(this.odak, this.cekimOdagi, this.cekimAgirligi, this.bakis);
  }

  private zemin(arazi: Arazi, x: number, z: number): number {
    const yukseklik = arazi.yukseklik(x, z);
    // Açıkta dalganın tepesi kamerayı yutmasın.
    return Math.max(yukseklik, SU_SEVIYESI + kistir(-yukseklik * 0.12, 0, 0.4));
  }
}
