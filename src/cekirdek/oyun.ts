import { Engine, Scene } from "@babylonjs/core";
import type { Arayuz } from "../arayuz/arayuz";
import { Dunya } from "../dunya/dunya";
import { MINDERLER, MINDER_YUKSEKLIGI, ODA } from "../dunya/ustaOcagiDuzeni";
import { Egitmen } from "../varliklar/egitmen";
import { Yaren } from "../varliklar/yaren";
import { ELEMENTLER } from "../veri/elementler";
import { BASLANGIC_YARENLERI } from "../veri/yarenler";
import { Girdi } from "./girdi";
import { aciFarki, yumusatma } from "./matematik";
import { OYUN_MESAFESI, TakipKamerasi } from "./kamera";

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
  /** Dünyadaki bütün yarenler. */
  readonly yarenler: Yaren[] = [];
  /** Oyuncunun seçtiği yaren; seçim yapılana kadar null. */
  yoldas: Yaren | null = null;

  private oynaniyor = false;
  private zaman = 0;
  /** Tanışma kartı açıkken kameranın gösterdiği yaren. */
  private tanisilan: Yaren | null = null;
  /** Tanışma kamerası eğitmenin hangi yanından bakıyor: 1 sol, -1 sağ. */
  private tanismaTarafi = 1;

  constructor(private readonly arayuz: Arayuz) {
    const tuval = arayuz.tuval;
    this.motor = new Engine(tuval, true, { stencil: false }, true);
    this.sahne = new Scene(this.motor);
    this.kamera = new TakipKamerasi(this.sahne);
    this.dunya = new Dunya(this.sahne);
    this.egitmen = new Egitmen(this.sahne, this.dunya);
    this.girdi = new Girdi(tuval);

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
    document.addEventListener("pointerlockchange", () => this.ipucuGuncelle());
    this.motor.runRenderLoop(() => this.kare());
  }

  /** Açılış ekranı kapanınca kontrolü oyuncuya verir. */
  basla(): void {
    this.oynaniyor = true;
    this.kamera.mesafeAyarla(OYUN_MESAFESI);
    this.kamera.egim = 0.42;
    this.girdi.etkin = true;
    this.girdi.kilitIste();
    this.arayuz.tuval.focus();
    this.arayuz.gorevYaz(this.yoldas ? GOREV_YOLA_CIK : GOREV_YOLDAS_SEC);
    this.ipucuGuncelle();
  }

  private ipucuGuncelle(): void {
    this.arayuz.ipucuGoster(this.oynaniyor && !this.girdi.kilitli && !this.arayuz.kartAcik);
  }

  private kare(): void {
    const dt = Math.min(this.motor.getDeltaTime() / 1000, AZAMI_KARE_SURESI);
    this.zaman += dt;

    const fare = this.girdi.fareDeltasiAl();
    const teker = this.girdi.tekerAl();

    if (this.oynaniyor && !this.arayuz.kartAcik) {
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
      this.egitmen.guncelle(dt, niyetX, niyetZ, this.girdi.kosuyorMu());
    } else {
      if (!this.oynaniyor) {
        // Açılış ekranında kamera odanın önünde ağır ağır salınır.
        this.kamera.sapma = ACILIS_SAPMASI + Math.sin(this.zaman * 0.16) * 0.3;
      }
      this.egitmen.guncelle(dt, 0, 0, false);
    }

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
        dt,
        yaren.x + ileri.z * TANISMA_KAYMASI,
        yaren.model.kok.position.y - 1.05,
        yaren.z - ileri.x * TANISMA_KAYMASI,
        this.dunya.arazi,
      );
    } else if (this.oynaniyor) {
      this.kamera.guncelle(dt, konum.x, konum.y, konum.z, this.dunya.arazi);
    } else {
      // Açılışta kamera odanın ortasına bakar; oda, soldaki kartın sağında
      // kalsın diye bakış noktası sola kaydırılır.
      const ileri = this.kamera.ileri();
      this.kamera.guncelle(
        dt,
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
        ].join("\n"),
      );
    }
  }

  /** Yoldaş seçilene kadar: yakındaki yaren için "E" ipucunu gösterir, basılınca kartını açar. */
  private tanismaGuncelle(): void {
    if (!this.oynaniyor || this.yoldas || this.arayuz.kartAcik) {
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
    this.arayuz.yarenKartiAc(
      {
        ad: tur.ad,
        element: `${element.ad} · ${element.tanim}`,
        elementRengi: element.renk,
        tanim: tur.tanim,
        huy: tur.huy,
        imzaGucu: tur.imzaGucu,
      },
      {
        sec: () => {
          this.yoldas = yaren;
          yaren.takibeBasla(this.egitmen);
          this.arayuz.bildir(`${tur.ad} artık yoldaşın!`);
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
