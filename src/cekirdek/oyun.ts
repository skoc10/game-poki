import { DefaultRenderingPipeline, Engine, Scene } from "@babylonjs/core";
import type { Arayuz } from "../arayuz/arayuz";
import { SU_SEVIYESI } from "../dunya/arazi";
import { Dunya } from "../dunya/dunya";
import type { ModelKutuphanesi } from "../dunya/modelKutuphanesi";
import { MINDERLER, MINDER_YUKSEKLIGI, ODA } from "../dunya/ustaOcagiDuzeni";
import { Egitmen } from "../varliklar/egitmen";
import { Yaren } from "../varliklar/yaren";
import { ELEMENTLER } from "../veri/elementler";
import { BASLANGIC_YARENLERI } from "../veri/yarenler";
import { Girdi } from "./girdi";
import { CevreSesleri } from "./cevreSesleri";
import { Macera } from "./macera";
import { aciFarki, yumusatma } from "./matematik";
import { OYUN_MESAFESI, TakipKamerasi } from "./kamera";
import { ses } from "./ses";
import { yarenSesi } from "./yarenSesi";
import { akis } from "./zamanAkisi";

/** Bir karede işlenecek en uzun süre; sekme arkada kalınca dev adımlar atılmasın. */
const AZAMI_KARE_SURESI = 0.05;
/** Eğitmen bir yarene bu kadar yaklaşınca onunla tanışabilir (metre). */
const TANISMA_MESAFESI = 2.1;

/** Açılış ekranındaki kamera: yatay açı, uzaklık ve bakış noktasının sola kayması. */
const ACILIS_SAPMASI = -0.5;
const ACILIS_MESAFESI = 9.5;
const ACILIS_KAYMASI = 2.6;

/** Tanışma kartı açıkken kamera: yarene uzaklık, omuz üstü açı ve bakış noktasının sağa kayması. */
const TANISMA_KAMERA_MESAFESI = 2.9;
const TANISMA_ACISI = 1.0;
const TANISMA_KAYMASI = 0.55;

/** Parçacık sistemlerinin olağan ilerleme hızı (Babylon'un varsayılanı). */
const PARCACIK_HIZI = 0.01;

const GOREV_YOLDAS_SEC = "Üç yarenle tanış, birini yoldaşın olarak seç";
const GOREV_YOLA_CIK = "Kapıdan çık, yoldaşınla Çayırova'yı keşfet";

/** Oyunun tamamı: motor, sahne, dünya, eğitmen, yarenler ve her karede çalışan döngü. */
export class Oyun {
  readonly motor: Engine;
  readonly sahne: Scene;
  readonly girdi: Girdi;
  readonly kamera: TakipKamerasi;
  readonly dunya: Dunya;
  readonly egitmen: Egitmen;
  /** Yabanıl yarenler, dövüş, yakalama ve koleksiyon. */
  readonly macera: Macera;
  /** Usta Ocağı'nda minderlerinde bekleyen başlangıç yarenleri. */
  readonly yarenler: Yaren[] = [];

  private readonly cevreSesleri: CevreSesleri;
  private oynaniyor = false;
  private zaman = 0;
  /** Tanışma kartı açıkken kameranın gösterdiği yaren. */
  private tanisilan: Yaren | null = null;
  /** Tanışma kamerası eğitmenin hangi yanından bakıyor: 1 sol, -1 sağ. */
  private tanismaTarafi = 1;

  /** @param modeller Önceden indirilmiş çevre modelleri. */
  constructor(
    private readonly arayuz: Arayuz,
    modeller: ModelKutuphanesi,
  ) {
    const tuval = arayuz.tuval;
    this.motor = new Engine(tuval, true, { stencil: false }, true);
    this.sahne = new Scene(this.motor);
    this.kamera = new TakipKamerasi(this.sahne);
    this.dunya = new Dunya(this.sahne, modeller);
    this.cevreSesleri = new CevreSesleri(this.dunya.arazi);
    this.goruntuCilasi();
    this.egitmen = new Egitmen(this.sahne, this.dunya);
    this.girdi = new Girdi(tuval);
    this.macera = new Macera(this.sahne, this.dunya, arayuz, this.girdi, this.egitmen, this.kamera);

    // Başlangıç yarenleri minderlerinde, kapıya dönük bekler.
    BASLANGIC_YARENLERI.forEach((tur, i) => {
      const minder = MINDERLER[i];
      if (!minder) throw new Error(`${tur.ad} için minder yok`);
      this.yarenler.push(new Yaren(this.sahne, this.dunya, tur, minder.x, minder.z, Math.PI, MINDER_YUKSEKLIGI));
    });

    // Açılışta kamera odaya güneydoğudan, uzaktan ve biraz yukarıdan bakar.
    this.kamera.sapma = ACILIS_SAPMASI;
    this.kamera.egim = 0.55;
    this.kamera.mesafeAyarla(ACILIS_MESAFESI);

    window.addEventListener("resize", () => this.motor.resize());
    // Tarayıcı sesi ancak bir girdiden sonra açar; sekmeye dönüşte de yeniden uyandırılır.
    for (const olay of ["keydown", "pointerdown"]) window.addEventListener(olay, () => this.oynaniyor && ses.hazirla());
    document.addEventListener("pointerlockchange", () => this.ipucuGuncelle());
    this.motor.runRenderLoop(() => this.kare());
  }

  /**
   * Çizimin üstüne binen son işlemler: ışıyan yüzeylerin (güçler, kor, kristal)
   * çevresine yayılan ışıma, kenar yumuşatma, biraz karşıtlık ve köşelerde kararma.
   */
  private goruntuCilasi(): void {
    const cila = new DefaultRenderingPipeline("cila", true, this.sahne, [this.kamera.kamera]);
    cila.fxaaEnabled = true;
    cila.bloomEnabled = true;
    cila.bloomThreshold = 0.95;
    cila.bloomWeight = 0.5;
    cila.bloomKernel = 56;
    cila.bloomScale = 0.5;
    const islem = cila.imageProcessing;
    islem.contrast = 1.14;
    islem.exposure = 1.04;
    islem.vignetteEnabled = true;
    islem.vignetteWeight = 1.3;
    islem.vignetteStretch = 0.4;
    islem.vignetteColor.set(0.02, 0.05, 0.08, 0);
  }

  /** Oyuncunun yanında yürüyen yaren; seçilmediyse ya da dinleniyorsa null. */
  get yoldas(): Yaren | null {
    return this.macera.yoldas;
  }

  /** Oyuncu Usta Ocağı'nda yoldaşını seçti mi. */
  private get yoldasSecildi(): boolean {
    return this.macera.koleksiyon.sayi > 0;
  }

  /** Açılış ekranı kapanınca kontrolü oyuncuya verir. */
  basla(): void {
    this.oynaniyor = true;
    ses.hazirla();
    this.kamera.mesafeAyarla(OYUN_MESAFESI);
    this.kamera.egim = 0.42;
    this.girdi.etkin = true;
    this.girdi.kilitIste();
    this.arayuz.tuval.focus();
    this.arayuz.gorevYaz(this.yoldasSecildi ? GOREV_YOLA_CIK : GOREV_YOLDAS_SEC);
    this.ipucuGuncelle();
  }

  private ipucuGuncelle(): void {
    this.arayuz.ipucuGoster(this.oynaniyor && !this.girdi.kilitli && !this.arayuz.pencereAcik);
  }

  private kare(): void {
    // Kamera ve girdi gerçek zamanda, oyunun geri kalanı ağır çekime uyan zamanda ilerler.
    const gercekDt = Math.min(this.motor.getDeltaTime() / 1000, AZAMI_KARE_SURESI);
    akis.guncelle(gercekDt);
    const dt = gercekDt * akis.olcek;
    this.zaman += dt;
    ses.hizAyarla(akis.olcek);
    // Parçacıklar da aynı hızda akar.
    for (const parcaciklar of this.sahne.particleSystems) parcaciklar.updateSpeed = PARCACIK_HIZI * akis.olcek;

    const fare = this.girdi.fareDeltasiAl();
    const teker = this.girdi.tekerAl();

    if (this.oynaniyor && !this.arayuz.pencereAcik) {
      this.kamera.dondur(fare.x, fare.y);
      this.kamera.yaklastir(teker);

      // Hareket tuşları kameranın baktığı yöne göre yorumlanır.
      const eksen = this.girdi.hareketEkseni();
      const ileri = this.kamera.ileri();
      let niyetX = ileri.x * eksen.y + ileri.z * eksen.x;
      let niyetZ = ileri.z * eksen.y - ileri.x * eksen.x;
      const boy = Math.hypot(niyetX, niyetZ);
      if (boy > 1) {
        niyetX /= boy;
        niyetZ /= boy;
      }
      if (this.macera.binicilik.binek) this.macera.binicilik.sur(niyetX, niyetZ, this.girdi.kosuyorMu());
      else if (this.macera.denizcilik.binili) this.macera.denizcilik.sur(niyetX, niyetZ, this.girdi.kosuyorMu());
      else this.egitmen.guncelle(dt, niyetX, niyetZ, this.girdi.kosuyorMu());
    } else {
      if (!this.oynaniyor) {
        // Açılış ekranında kamera odanın önünde ağır ağır salınır.
        this.kamera.sapma = ACILIS_SAPMASI + Math.sin(this.zaman * 0.16) * 0.3;
      }
      if (this.macera.binicilik.binek) this.macera.binicilik.sur(0, 0, false);
      else if (!this.macera.denizcilik.binili) this.egitmen.guncelle(dt, 0, 0, false);
    }

    // Sesler kameranın durduğu yerden duyulur.
    const kulak = this.kamera.kamera.position;
    ses.kulakKonumu(kulak.x, kulak.z, this.kamera.sapma);
    this.cevreSesleri.guncelle(gercekDt, kulak, this.dunya.gokyuzu.durum.gece, this.macera.denizcilik.binili);
    this.macera.guncelle(dt, this.oynaniyor, gercekDt);
    for (const yaren of this.yarenler) yaren.guncelle(dt, this.egitmen);
    this.tanismaGuncelle();

    const konum = this.egitmen.konum;
    if (this.oynaniyor && this.tanisilan) {
      // Tanışırken kamera eğitmenin yanından yarene döner; eğitmen araya
      // girmesin diye yandan bakar, yaren sağdaki kartın solunda kalsın diye
      // bakış noktası sağa kaydırılır.
      const yaren = this.tanisilan;
      const hedefSapma =
        Math.atan2(yaren.x - this.egitmen.x, yaren.z - this.egitmen.z) + this.tanismaTarafi * TANISMA_ACISI;
      this.kamera.sapma += aciFarki(hedefSapma, this.kamera.sapma) * yumusatma(5, dt);
      const ileri = this.kamera.ileri();
      this.kamera.guncelle(
        gercekDt,
        yaren.x + ileri.z * TANISMA_KAYMASI,
        yaren.model.kok.position.y - 1.05,
        yaren.z - ileri.x * TANISMA_KAYMASI,
        this.dunya.arazi,
      );
    } else if (this.oynaniyor) {
      // Binekteyken kamera eğitmeni değil, bineği izler.
      const izlenen = this.macera.binicilik.binek?.model.kok.position ?? konum;
      // Salda ufuk sallanmasın diye kamera dalgayı değil, denizin düz yüzeyini izler.
      const izlenenY = this.macera.denizcilik.binili ? SU_SEVIYESI + 0.3 : izlenen.y;
      this.kamera.guncelle(gercekDt, izlenen.x, izlenenY, izlenen.z, this.dunya.arazi);
    } else {
      // Açılışta kamera odanın ortasına bakar; oda, soldaki kartın sağında
      // kalsın diye bakış noktası sola kaydırılır.
      const ileri = this.kamera.ileri();
      this.kamera.guncelle(
        gercekDt,
        ODA.x - ileri.z * ACILIS_KAYMASI,
        this.dunya.ustaOcagi.zemin - 0.9,
        ODA.z + 0.6 + ileri.x * ACILIS_KAYMASI,
        this.dunya.arazi,
      );
    }
    this.dunya.guncelle(dt, this.zaman, this.egitmen, this.kamera.kamera.position);
    this.sahne.render();
    this.girdi.kareSonu();

    if (this.arayuz.hataAyiklamaAcik) {
      this.arayuz.hataAyiklamaYaz(
        [
          `kare/sn  ${this.motor.getFps().toFixed(0)}`,
          `konum    ${konum.x.toFixed(1)}  ${konum.y.toFixed(1)}  ${konum.z.toFixed(1)}`,
          `hız      ${this.egitmen.hiz.toFixed(1)} m/sn`,
          `engel    ${this.dunya.engeller.sayi}`,
          `yoldaş   ${this.yoldas ? `${this.yoldas.tur.ad} (${this.yoldas.durum})` : "yok"}`,
          `yabanıl  ${this.macera.yaban.yarenler.length}`,
          `çizim    ${this.sahne.getActiveMeshes().length} ağ`,
        ].join("\n"),
      );
    }
  }

  /** Yoldaş seçilene kadar: yakındaki yaren için "E" ipucunu gösterir, basılınca kartını açar. */
  private tanismaGuncelle(): void {
    // Yoldaş seçildikten sonra "E" ipucunu macera yönetir (kişilerle konuşma).
    if (this.yoldasSecildi) return;
    if (!this.oynaniyor || this.arayuz.pencereAcik) {
      this.arayuz.etkilesimGoster(null);
      return;
    }

    let yakin: Yaren | null = null;
    let enYakin = TANISMA_MESAFESI;
    for (const yaren of this.yarenler) {
      const uzaklik = Math.hypot(yaren.x - this.egitmen.x, yaren.z - this.egitmen.z);
      if (uzaklik < enYakin) {
        enYakin = uzaklik;
        yakin = yaren;
      }
    }

    this.arayuz.etkilesimGoster(yakin ? `${yakin.tur.ad} ile tanış` : null);
    if (yakin && this.girdi.basildiMi("KeyE")) this.tanis(yakin);
  }

  /**
   * Tanışma kamerası eğitmenin hangi yanından baksın: önünde eşya ya da
   * duvar olmayan taraf. İkisi de açıksa (ya da kapalıysa) soldan bakar.
   */
  private tanismaTarafiSec(yaren: Yaren): 1 | -1 {
    const taban = Math.atan2(yaren.x - this.egitmen.x, yaren.z - this.egitmen.z);
    const engeller = this.dunya.engeller;
    const acik = (taraf: number): boolean => {
      const sapma = taban + taraf * TANISMA_ACISI;
      const yonX = Math.sin(sapma);
      const yonZ = Math.cos(sapma);
      const kameraX = yaren.x - yonX * TANISMA_KAMERA_MESAFESI;
      const kameraZ = yaren.z - yonZ * TANISMA_KAMERA_MESAFESI;
      // Yarenin kendi minderi sayılmasın diye görüş hattı yarenin biraz önünde biter.
      return (
        !engeller.carpiyorMu(kameraX, kameraZ, 0.5) &&
        !engeller.parcaKesiyorMu(kameraX, kameraZ, yaren.x - yonX * 0.75, yaren.z - yonZ * 0.75)
      );
    };
    return !acik(1) && acik(-1) ? -1 : 1;
  }

  private tanis(yaren: Yaren): void {
    const tur = yaren.tur;
    const element = ELEMENTLER[tur.element];
    // Kart açıkken düğmelere tıklanabilsin diye fare serbest bırakılır.
    if (this.girdi.kilitli) document.exitPointerLock();

    // Kamera yarene yaklaşır; kart kapanınca eski uzaklığına döner.
    const onceki = { egim: this.kamera.egim, mesafe: this.kamera.mesafeHedefi };
    this.tanisilan = yaren;
    this.tanismaTarafi = this.tanismaTarafiSec(yaren);
    this.kamera.egim = 0.22;
    this.kamera.mesafeAyarla(TANISMA_KAMERA_MESAFESI);

    const kapaninca = (): void => {
      this.tanisilan = null;
      this.kamera.egim = onceki.egim;
      this.kamera.mesafeAyarla(onceki.mesafe);
      this.girdi.kilitIste();
      this.ipucuGuncelle();
    };
    yarenSesi.selamla(yaren);
    this.arayuz.yarenKartiAc(
      {
        ad: tur.ad,
        element: `${element.ad} · ${element.tanim}`,
        elementRengi: element.renk,
        tanim: tur.tanim,
        huy: tur.huy,
        imzaGucu: tur.guc.ad,
      },
      {
        sec: () => {
          this.macera.yoldasBelirle(yaren);
          this.yarenler.splice(this.yarenler.indexOf(yaren), 1);
          yaren.takibeBasla(this.egitmen);
          this.arayuz.bildir(`${tur.ad} artık yoldaşın!`);
          yarenSesi.seslen(yaren, "sevinc", 0.5);
          this.arayuz.gorevYaz(GOREV_YOLA_CIK);
          kapaninca();
        },
        vazgec: kapaninca,
      },
    );
    this.arayuz.etkilesimGoster(null);
    this.ipucuGuncelle();
  }
}
