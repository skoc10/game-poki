/**
 * Oyunun sesleri. Hiçbiri dosya değildir: hepsi tarayıcının ses motorunda
 * (Web Audio) salınıcılar ve süzülmüş gürültüyle o anda üretilir.
 *
 * Tarayıcılar, kullanıcı bir tuşa ya da düğmeye basmadan ses çalmaya izin
 * vermez; `hazirla` ilk girdide çağrılır. O ana kadar istenen sesler yutulur.
 */

import type { HamleTuru } from "../varliklar/hamleler";
import type { ElementKimligi } from "../veri/elementler";
import type { GucEfekti } from "../veri/yarenTuru";

type Dalga = OscillatorType;

interface Ton {
  /** Başlangıç ve bitiş frekansı (Hz). */
  frekans: readonly [number, number];
  sure: number;
  dalga?: Dalga;
  siddet?: number;
  /** Sesin başlamasına kadar beklenen süre (saniye). */
  gecikme?: number;
  /** Doyumdan geçsin mi: darbelere kir ve ağırlık katar. */
  kirli?: boolean;
}

interface Hisirti {
  sure: number;
  /** Süzgecin başlangıç ve bitiş frekansı (Hz). */
  suzgec: readonly [number, number];
  siddet?: number;
  gecikme?: number;
  /** Süzgeç türü: alçak geçiren boğuk, bant geçiren ıslık gibi, yüksek geçiren cızırtılıdır. */
  tur?: BiquadFilterType;
  kirli?: boolean;
}

export type GucSesi = GucEfekti["bicim"];

/** Bu uzaklıkta ses yarıya iner (metre). */
const YARI_UZAKLIK = 16;

class SesMotoru {
  private baglam: AudioContext | null = null;
  private cikis: GainNode | null = null;
  private gurultu: AudioBuffer | null = null;
  /** Ağır çekimde sesler de pesleşir: 1 olağan hız. */
  private hiz = 1;
  private kapali = false;
  /** Büyük darbelerin yankılandığı kol. */
  private yanki: ConvolverNode | null = null;
  /** Darbelere kir katan, sesi doyuran şekillendirici. */
  private doyum: WaveShaperNode | null = null;
  private ruzgarKazanci: GainNode | null = null;
  private ruzgarSuzgeci: BiquadFilterNode | null = null;
  /** Kulağın yeri ve baktığı yön: kamera. */
  private readonly kulak = { x: 0, z: 0, yon: 0 };
  /** O an çalınan seslerin yanı (-1 sol, 1 sağ), uzaklık kazancı ve yankı oranı. */
  private yan = 0;
  private yakinlik = 1;
  private yankiOrani = 0;

  /** Ses motorunu açar; bir kullanıcı girdisinin içinden çağrılmalıdır. */
  hazirla(): void {
    if (this.kapali) return;
    try {
      if (!this.baglam) {
        const Baglam = window.AudioContext;
        if (!Baglam) {
          this.kapali = true;
          return;
        }
        this.baglam = new Baglam();
        this.cikis = this.baglam.createGain();
        this.cikis.gain.value = 0.55;
        // Üst üste binen sesler bozulmasın diye çıkış sıkıştırılır.
        const sikistirici = this.baglam.createDynamicsCompressor();
        this.cikis.connect(sikistirici);
        sikistirici.connect(this.baglam.destination);

        const uzunluk = this.baglam.sampleRate;
        this.gurultu = this.baglam.createBuffer(1, uzunluk, this.baglam.sampleRate);
        const veri = this.gurultu.getChannelData(0);
        for (let i = 0; i < uzunluk; i++) veri[i] = Math.random() * 2 - 1;
        this.kollariKur(this.baglam, this.cikis);
      }
      if (this.baglam.state === "suspended") void this.baglam.resume().catch(() => {});
    } catch {
      this.kapali = true;
    }
  }

  /** Oyunun akış hızı; ağır çekimde sesler de uzar ve pesleşir. */
  hizAyarla(hiz: number): void {
    this.hiz = Math.min(1, Math.max(0.35, hiz));
  }

  /** Yankı, doyum ve rüzgâr kollarını kurar. */
  private kollariKur(baglam: AudioContext, cikis: GainNode): void {
    // Açık arazinin yankısı: sönen, iki kulağa ayrı gürültü.
    const uzunluk = Math.floor(baglam.sampleRate * 1.7);
    const tepki = baglam.createBuffer(2, uzunluk, baglam.sampleRate);
    for (let kanal = 0; kanal < 2; kanal++) {
      const veri = tepki.getChannelData(kanal);
      for (let i = 0; i < uzunluk; i++) veri[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / uzunluk, 3.2);
    }
    this.yanki = baglam.createConvolver();
    this.yanki.buffer = tepki;
    const yankiSuzgeci = baglam.createBiquadFilter();
    yankiSuzgeci.type = "lowpass";
    yankiSuzgeci.frequency.value = 2400;
    this.yanki.connect(yankiSuzgeci);
    yankiSuzgeci.connect(cikis);

    const egri = new Float32Array(257);
    for (let i = 0; i < 257; i++) egri[i] = Math.tanh(((i - 128) / 128) * 3.2) * 0.8;
    this.doyum = baglam.createWaveShaper();
    this.doyum.curve = egri;
    this.doyum.connect(cikis);

    const ruzgar = baglam.createBufferSource();
    ruzgar.buffer = this.gurultu;
    ruzgar.loop = true;
    this.ruzgarSuzgeci = baglam.createBiquadFilter();
    this.ruzgarSuzgeci.type = "bandpass";
    this.ruzgarSuzgeci.Q.value = 0.7;
    this.ruzgarSuzgeci.frequency.value = 300;
    this.ruzgarKazanci = baglam.createGain();
    this.ruzgarKazanci.gain.value = 0;
    ruzgar.connect(this.ruzgarSuzgeci);
    this.ruzgarSuzgeci.connect(this.ruzgarKazanci);
    this.ruzgarKazanci.connect(cikis);
    ruzgar.start();
  }

  /** Binekle giderken kulakta uğuldayan rüzgâr: 0 sessiz, 1 en hızlı. */
  ruzgar(siddet: number): void {
    const baglam = this.baglam;
    if (!baglam || !this.ruzgarKazanci || !this.ruzgarSuzgeci) return;
    this.ruzgarKazanci.gain.setTargetAtTime(siddet * 0.3, baglam.currentTime, 0.25);
    this.ruzgarSuzgeci.frequency.setTargetAtTime(260 + siddet * 900, baglam.currentTime, 0.3);
  }

  /** Seslerin duyulduğu yer: kameranın konumu ve yatay bakış yönü. */
  kulakKonumu(x: number, z: number, yon: number): void {
    this.kulak.x = x;
    this.kulak.z = z;
    this.kulak.yon = yon;
  }

  /** İçinde çalınan sesler dünyanın verilen noktasından gelir: uzaksa kısılır, yandaysa o kulakta duyulur. */
  konumda(x: number, z: number, cal: () => void): void {
    const dx = x - this.kulak.x;
    const dz = z - this.kulak.z;
    const uzaklik = Math.hypot(dx, dz);
    const sag = dx * Math.cos(this.kulak.yon) - dz * Math.sin(this.kulak.yon);
    this.yan = uzaklik > 0.5 ? (sag / uzaklik) * Math.min(0.8, uzaklik / 8) : 0;
    this.yakinlik = 1 / (1 + Math.pow(uzaklik / YARI_UZAKLIK, 2));
    try {
      cal();
    } finally {
      this.yan = 0;
      this.yakinlik = 1;
    }
  }

  /** İçinde çalınan sesler verilen oranda yankılanır. */
  private yankili(oran: number, cal: () => void): void {
    const onceki = this.yankiOrani;
    this.yankiOrani = oran;
    cal();
    this.yankiOrani = onceki;
  }

  /** Sesin kazanç düğümünü çıkışa bağlar; yanı, yankısı ve doyumu buradan geçer. */
  private bagla(kazanc: AudioNode, kirli = false): void {
    const baglam = this.baglam!;
    let son: AudioNode = kazanc;
    if (this.yan !== 0) {
      const yanci = baglam.createStereoPanner();
      yanci.pan.value = Math.max(-1, Math.min(1, this.yan));
      son.connect(yanci);
      son = yanci;
    }
    son.connect(kirli && this.doyum ? this.doyum : this.cikis!);
    if (this.yankiOrani > 0 && this.yanki) {
      const gonderi = baglam.createGain();
      gonderi.gain.value = this.yankiOrani;
      son.connect(gonderi);
      gonderi.connect(this.yanki);
    }
  }

  private ton({ frekans, sure, dalga = "sine", siddet: tamSiddet = 0.3, gecikme = 0, kirli = false }: Ton): void {
    const baglam = this.baglam;
    if (!baglam || !this.cikis || baglam.state !== "running") return;
    const bas = baglam.currentTime + gecikme / this.hiz;
    const uzunluk = sure / this.hiz;
    const siddet = Math.max(0.0002, tamSiddet * this.yakinlik);
    const salinici = baglam.createOscillator();
    salinici.type = dalga;
    salinici.frequency.setValueAtTime(frekans[0] * this.hiz, bas);
    salinici.frequency.exponentialRampToValueAtTime(Math.max(20, frekans[1] * this.hiz), bas + uzunluk);
    const kazanc = baglam.createGain();
    kazanc.gain.setValueAtTime(0.0001, bas);
    kazanc.gain.exponentialRampToValueAtTime(siddet, bas + Math.min(0.012, uzunluk * 0.2));
    kazanc.gain.exponentialRampToValueAtTime(0.0001, bas + uzunluk);
    salinici.connect(kazanc);
    this.bagla(kazanc, kirli);
    salinici.start(bas);
    salinici.stop(bas + uzunluk + 0.02);
  }

  private hisirti({ sure, suzgec, siddet: tamSiddet = 0.3, gecikme = 0, tur = "bandpass", kirli = false }: Hisirti): void {
    const baglam = this.baglam;
    if (!baglam || !this.cikis || !this.gurultu || baglam.state !== "running") return;
    const bas = baglam.currentTime + gecikme / this.hiz;
    const uzunluk = sure / this.hiz;
    const siddet = Math.max(0.0002, tamSiddet * this.yakinlik);
    const kaynak = baglam.createBufferSource();
    kaynak.buffer = this.gurultu;
    kaynak.loop = true;
    const suzgecDugumu = baglam.createBiquadFilter();
    suzgecDugumu.type = tur;
    suzgecDugumu.Q.value = 0.9;
    suzgecDugumu.frequency.setValueAtTime(suzgec[0] * this.hiz, bas);
    suzgecDugumu.frequency.exponentialRampToValueAtTime(Math.max(30, suzgec[1] * this.hiz), bas + uzunluk);
    const kazanc = baglam.createGain();
    kazanc.gain.setValueAtTime(0.0001, bas);
    kazanc.gain.exponentialRampToValueAtTime(siddet, bas + Math.min(0.015, uzunluk * 0.2));
    kazanc.gain.exponentialRampToValueAtTime(0.0001, bas + uzunluk);
    kaynak.connect(suzgecDugumu);
    suzgecDugumu.connect(kazanc);
    this.bagla(kazanc, kirli);
    kaynak.start(bas, Math.random() * 0.5);
    kaynak.stop(bas + uzunluk + 0.02);
  }

  /** Hamle havayı yararken çıkan savrulma sesi; iri yarende daha pes. */
  savurma(boy: number): void {
    const pes = 1 / Math.sqrt(Math.max(0.5, boy));
    this.hisirti({ sure: 0.24, suzgec: [500 * pes, 2400 * pes], siddet: 0.55 });
    this.hisirti({ sure: 0.16, suzgec: [2200 * pes, 700 * pes], siddet: 0.4, gecikme: 0.14 });
  }

  /**
   * Yakın dövüş darbesi: her hamlenin sesi başkadır, iri yarenin darbesi daha tok iner.
   * @param boy Vuranın boyu (metre).
   */
  vurus(tur: HamleTuru, boy: number): void {
    const agir = Math.min(2.2, 0.6 + boy * 0.5);
    const pes = 1 / Math.sqrt(agir);
    // Gövdeye inen etli darbe her hamlede vardır.
    this.ton({ frekans: [170 * pes, 42], sure: 0.14 + agir * 0.06, dalga: "sine", siddet: 0.5 + agir * 0.12, kirli: true });
    this.hisirti({ sure: 0.07, suzgec: [2200 * pes, 500], siddet: 0.34 });
    if (tur === "pence") {
      // Üç tırnağın art arda yırtması.
      for (let i = 0; i < 3; i++) this.hisirti({ sure: 0.1, suzgec: [5200 - i * 500, 1500], siddet: 0.24, gecikme: i * 0.03 });
    } else if (tur === "isir") {
      this.ton({ frekans: [900, 260], sure: 0.05, dalga: "square", siddet: 0.16 });
      this.ton({ frekans: [760, 200], sure: 0.06, dalga: "square", siddet: 0.14, gecikme: 0.045 });
      this.hisirti({ sure: 0.06, suzgec: [3400, 1800], siddet: 0.26 });
    } else if (tur === "kuyruk") {
      this.hisirti({ sure: 0.06, suzgec: [6500, 2500], siddet: 0.42, tur: "highpass" });
      this.ton({ frekans: [420, 90], sure: 0.1, dalga: "triangle", siddet: 0.3 });
    } else if (tur === "ezme" || tur === "dalis") {
      this.yankili(0.3, () => {
        this.ton({ frekans: [95 * pes, 28], sure: 0.5, dalga: "sine", siddet: 0.7, kirli: true });
        this.hisirti({ sure: 0.45, suzgec: [900, 120], siddet: 0.42, tur: "lowpass" });
      });
    }
  }

  /** Vuruştan sıyrılma: kısa, boş bir vınlama. */
  siyrilma(): void {
    this.hisirti({ sure: 0.2, suzgec: [900, 4200], siddet: 0.8 });
  }

  /** Gövdenin yere çarpması; iri yarende toprak gümbürder. */
  yereDusus(boy: number): void {
    const agir = Math.min(2, 0.5 + boy * 0.4);
    this.yankili(agir > 1 ? 0.25 : 0.08, () => {
      this.ton({ frekans: [110 / agir, 30], sure: 0.18 + agir * 0.12, dalga: "sine", siddet: 0.35 * agir, kirli: true });
      this.hisirti({ sure: 0.2 + agir * 0.1, suzgec: [700, 130], siddet: 0.24 * agir, tur: "lowpass" });
    });
  }

  /**
   * Yarenin sesi: gırtlaktan gelen, titreyen bir ton iki süzgeçten geçer. Küçük
   * yaren cıvıldar, dev gümbür gümbür kükrer.
   * @param boy Yarenin boyu (metre).
   * @param tur meydan: dövüşe girerken; ofke: ağır gücünü toplarken; aci: ağır darbe yiyince.
   */
  kukreme(boy: number, tur: "meydan" | "ofke" | "aci"): void {
    const baglam = this.baglam;
    if (!baglam || !this.cikis || !this.gurultu || baglam.state !== "running") return;
    const iri = Math.min(4.5, Math.max(0.4, boy));
    const taban = (tur === "aci" ? 300 : 210) / Math.pow(iri, 0.85);
    const sure = ((tur === "aci" ? 0.32 : tur === "ofke" ? 0.75 : 0.9) * (0.6 + iri * 0.16)) / this.hiz;
    const bas = baglam.currentTime;
    const siddet = Math.max(0.0002, (0.2 + iri * 0.07) * this.yakinlik);

    const zarf = baglam.createGain();
    zarf.gain.setValueAtTime(0.0001, bas);
    zarf.gain.exponentialRampToValueAtTime(siddet, bas + sure * 0.16);
    zarf.gain.setValueAtTime(siddet, bas + sure * 0.5);
    zarf.gain.exponentialRampToValueAtTime(0.0001, bas + sure);

    // Gırtlak titremesi: sesi hırıltıya çeviren hızlı kısılıp açılma.
    const titreme = baglam.createOscillator();
    titreme.frequency.value = (iri > 1 ? 26 : 44) * this.hiz;
    const titremeKazanci = baglam.createGain();
    titremeKazanci.gain.value = 0.45;
    const hirilti = baglam.createGain();
    hirilti.gain.value = 0.6;
    titreme.connect(titremeKazanci);
    titremeKazanci.connect(hirilti.gain);

    for (const [oran, kazanc] of [
      [1, 0.9],
      [1.012, 0.7],
      [0.5, 0.7],
    ] as const) {
      const ses = baglam.createOscillator();
      ses.type = "sawtooth";
      const f = taban * oran * this.hiz;
      ses.frequency.setValueAtTime(f * 0.8, bas);
      ses.frequency.linearRampToValueAtTime(f * (tur === "aci" ? 1.6 : 1.3), bas + sure * 0.25);
      ses.frequency.exponentialRampToValueAtTime(Math.max(20, f * 0.55), bas + sure);
      const pay = baglam.createGain();
      pay.gain.value = kazanc;
      ses.connect(pay);
      pay.connect(hirilti);
      ses.start(bas);
      ses.stop(bas + sure + 0.05);
    }
    // Nefes.
    const nefes = baglam.createBufferSource();
    nefes.buffer = this.gurultu;
    nefes.loop = true;
    const nefesKazanci = baglam.createGain();
    nefesKazanci.gain.value = 0.5;
    nefes.connect(nefesKazanci);
    nefesKazanci.connect(hirilti);

    // Ağız açılıp kapanırken tınısı değişen iki süzgeç.
    const kucult = 1 / Math.pow(iri, 0.35);
    for (const [ilk, tepe, q] of [
      [420, 820, 3],
      [1100, 1900, 4],
    ] as const) {
      const suzgec = baglam.createBiquadFilter();
      suzgec.type = "bandpass";
      suzgec.Q.value = q;
      suzgec.frequency.setValueAtTime(ilk * kucult * this.hiz, bas);
      suzgec.frequency.linearRampToValueAtTime(tepe * kucult * this.hiz, bas + sure * 0.3);
      suzgec.frequency.linearRampToValueAtTime(ilk * 0.7 * kucult * this.hiz, bas + sure);
      hirilti.connect(suzgec);
      suzgec.connect(zarf);
    }
    titreme.start(bas);
    titreme.stop(bas + sure + 0.05);
    nefes.start(bas, Math.random() * 0.5);
    nefes.stop(bas + sure + 0.05);
    this.yankili(iri > 1.4 ? 0.35 : 0.1, () => this.bagla(zarf, iri > 1.4));
  }

  /** Güç toplama: yükselen bir uğultu; ağır güçte uzun ve gümbürtülü. */
  gucToplama(element: ElementKimligi, sure: number): void {
    const taban = { kor: 110, ayaz: 260, filiz: 170, firtina: 220, dalga: 140, kaya: 80 }[element];
    this.ton({ frekans: [taban, taban * 4.2], sure, dalga: "sawtooth", siddet: 0.12 });
    this.ton({ frekans: [taban * 0.5, taban * 1.4], sure, dalga: "sine", siddet: 0.22 });
    this.hisirti({ sure, suzgec: [400, 3200], siddet: 0.14 });
    if (element === "firtina") {
      for (let t = 0; t < sure; t += 0.07) this.hisirti({ sure: 0.03, suzgec: [6000, 3500], siddet: 0.2 * (t / sure), gecikme: t, tur: "highpass" });
    } else if (element === "ayaz") {
      for (let i = 0; i < 5; i++) this.ton({ frekans: [2100 + i * 330, 2200 + i * 330], sure: 0.12, dalga: "sine", siddet: 0.05, gecikme: (sure * i) / 5 });
    }
  }

  /** Gücün fırlatılması; her biçimin sesi başkadır. */
  gucAtisi(bicim: GucSesi): void {
    if (bicim === "cark") {
      // Çark: şırıltı ve dönen bir vınlama.
      this.hisirti({ sure: 0.5, suzgec: [2600, 700], siddet: 0.8 });
      this.ton({ frekans: [320, 180], sure: 0.45, dalga: "sine", siddet: 0.2 });
    } else if (bicim === "top") {
      // Ateş ya da taş topu: boğuk bir "vuuf".
      this.hisirti({ sure: 0.4, suzgec: [900, 200], siddet: 1, tur: "lowpass" });
      this.ton({ frekans: [150, 70], sure: 0.35, dalga: "sawtooth", siddet: 0.3 });
    } else if (bicim === "diken") {
      // Dikenler: art arda üç kısa ıslık.
      for (let i = 0; i < 3; i++) this.hisirti({ sure: 0.09, suzgec: [5200, 2400], siddet: 0.6, gecikme: i * 0.05 });
    } else if (bicim === "hilal") {
      // Rüzgâr hilali: uzun, tiz bir ıslık.
      this.hisirti({ sure: 0.45, suzgec: [1200, 5200], siddet: 0.85 });
      this.ton({ frekans: [900, 1500], sure: 0.3, dalga: "sine", siddet: 0.08 });
    } else if (bicim === "isin") {
      // Soluk: kükreyen, çatırdayan uzun bir alev.
      this.yankili(0.25, () => {
        this.hisirti({ sure: 0.95, suzgec: [700, 1500], siddet: 0.55, tur: "lowpass", kirli: true });
        this.hisirti({ sure: 0.8, suzgec: [2600, 900], siddet: 0.24 });
        this.ton({ frekans: [90, 60], sure: 0.9, dalga: "sawtooth", siddet: 0.26, kirli: true });
      });
      for (let i = 0; i < 9; i++) this.hisirti({ sure: 0.025, suzgec: [4200, 2000], siddet: 0.2, gecikme: 0.08 + Math.random() * 0.75 });
    } else if (bicim === "yarik") {
      // Yer çatlaması.
      this.yankili(0.25, () => {
        this.ton({ frekans: [70, 34], sure: 0.7, dalga: "sine", siddet: 0.6, kirli: true });
        this.hisirti({ sure: 0.6, suzgec: [500, 140], siddet: 0.44, tur: "lowpass" });
      });
    } else if (bicim === "yildirim") {
      // Uzaktan gelen gök gürlemesi.
      this.yankili(0.5, () => {
        this.hisirti({ sure: 0.7, suzgec: [160, 320], siddet: 0.5, tur: "lowpass" });
        this.ton({ frekans: [48, 60], sure: 0.65, dalga: "sine", siddet: 0.4 });
      });
    } else {
      // Dev dalga: kabaran suyun uğultusu.
      this.yankili(0.2, () => {
        this.hisirti({ sure: 1, suzgec: [260, 1700], siddet: 1.3, tur: "lowpass" });
        this.hisirti({ sure: 0.9, suzgec: [900, 3200], siddet: 0.55 });
      });
    }
  }

  /** Yerden fışkıran her dikit: taş çatırtısı, buz şıngırtısı ya da dal gıcırtısı. */
  dikitCikisi(element: ElementKimligi): void {
    if (element === "ayaz") {
      this.ton({ frekans: [2400 + Math.random() * 900, 1700], sure: 0.12, dalga: "triangle", siddet: 0.14 });
      this.hisirti({ sure: 0.08, suzgec: [6200, 3200], siddet: 0.22, tur: "highpass" });
    } else if (element === "filiz") {
      this.ton({ frekans: [180, 420 + Math.random() * 120], sure: 0.12, dalga: "sawtooth", siddet: 0.1 });
      this.hisirti({ sure: 0.12, suzgec: [1400, 3000], siddet: 0.22 });
    } else {
      this.ton({ frekans: [130 + Math.random() * 40, 48], sure: 0.14, dalga: "triangle", siddet: 0.4, kirli: true });
      this.hisirti({ sure: 0.12, suzgec: [1600, 400], siddet: 0.3 });
    }
  }

  /**
   * Gücün hedefe çarpması: ortak bir gövde darbesi ve elementin kendi sesi.
   * @param agir Ağır güç mü; daha uzun, daha tok ve yankılıdır.
   */
  gucCarpmasi(etki: "etkili" | "zayif" | "olagan", element: ElementKimligi, agir: boolean): void {
    const sert = etki === "etkili" ? 1.35 : etki === "zayif" ? 0.6 : 1;
    const guc = Math.min(1.3, sert) * (agir ? 1.15 : 0.7);
    this.yankili(agir ? 0.4 : 0.12, () => {
      this.ton({ frekans: [120 * sert, 34], sure: agir ? 0.6 : 0.3, dalga: "sine", siddet: 0.62 * guc, kirli: agir });
      this.hisirti({ sure: agir ? 0.4 : 0.22, suzgec: [3000 * sert, 220], siddet: 0.42 * guc, tur: "lowpass" });
      switch (element) {
        case "kor":
          this.hisirti({ sure: agir ? 0.9 : 0.4, suzgec: [1400, 260], siddet: 0.42 * guc, tur: "lowpass", kirli: true });
          for (let i = 0; i < (agir ? 10 : 4); i++) this.hisirti({ sure: 0.03, suzgec: [4800, 2200], siddet: 0.22 * guc, gecikme: 0.08 + Math.random() * 0.6 });
          break;
        case "ayaz":
          // Kırılan buz: dağılan camsı çınlamalar.
          this.hisirti({ sure: 0.14, suzgec: [7000, 3800], siddet: 0.4 * guc, tur: "highpass" });
          for (let i = 0; i < (agir ? 9 : 4); i++) {
            const f = 1700 + Math.random() * 3200;
            this.ton({ frekans: [f, f * 0.96], sure: 0.12 + Math.random() * 0.2, dalga: "sine", siddet: 0.09 * guc, gecikme: Math.random() * 0.3 });
          }
          break;
        case "filiz":
          this.ton({ frekans: [500, 130], sure: 0.1, dalga: "triangle", siddet: 0.36 * guc });
          this.hisirti({ sure: 0.5, suzgec: [3400, 1300], siddet: 0.24 * guc });
          if (agir) for (let i = 0; i < 4; i++) this.ton({ frekans: [190 + i * 30, 330], sure: 0.12, dalga: "sawtooth", siddet: 0.08, gecikme: 0.12 + i * 0.09 });
          break;
        case "firtina":
          // Çatlayan şimşek, ardından gürleme.
          this.hisirti({ sure: 0.09, suzgec: [9000, 2500], siddet: 0.6 * guc, tur: "highpass" });
          for (let i = 0; i < 5; i++) this.hisirti({ sure: 0.03, suzgec: [7500, 3000], siddet: 0.34 * guc, gecikme: 0.05 + i * 0.045, tur: "highpass" });
          if (agir) this.hisirti({ sure: 1.5, suzgec: [420, 70], siddet: 0.6, gecikme: 0.12, tur: "lowpass", kirli: true });
          break;
        case "dalga":
          this.hisirti({ sure: agir ? 0.9 : 0.4, suzgec: [2600, 500], siddet: 0.44 * guc });
          for (let i = 0; i < 6; i++) {
            const f = 420 + Math.random() * 700;
            this.ton({ frekans: [f, f * 1.7], sure: 0.07, dalga: "sine", siddet: 0.1 * guc, gecikme: 0.12 + Math.random() * 0.45 });
          }
          break;
        case "kaya":
          for (let i = 0; i < (agir ? 7 : 3); i++) {
            const gecikme = i === 0 ? 0 : 0.1 + Math.random() * 0.7;
            this.ton({ frekans: [150 + Math.random() * 90, 60], sure: 0.1, dalga: "triangle", siddet: 0.3 * guc, gecikme, kirli: true });
            this.hisirti({ sure: 0.07, suzgec: [1500, 500], siddet: 0.24 * guc, gecikme });
          }
          break;
      }
    });
    if (etki === "etkili") this.ton({ frekans: [1500, 2600], sure: 0.22, dalga: "triangle", siddet: 0.16, gecikme: 0.03 });
    if (etki === "zayif") this.ton({ frekans: [300, 220], sure: 0.14, dalga: "square", siddet: 0.07 });
  }

  /** Zamanın ağırlaşması: dibe inen bir uğultu ve içe çekilen hava. */
  agirCekim(): void {
    const onceki = this.hiz;
    this.hiz = 1;
    this.ton({ frekans: [150, 36], sure: 0.7, dalga: "sine", siddet: 0.42 });
    this.hisirti({ sure: 0.6, suzgec: [2600, 180], siddet: 0.2 });
    this.hiz = onceki;
  }

  /** Dev yarenin adımı. */
  agirAdim(boy: number): void {
    this.ton({ frekans: [80, 32], sure: 0.18, dalga: "sine", siddet: Math.min(0.6, 0.15 * boy) });
    this.hisirti({ sure: 0.12, suzgec: [420, 110], siddet: Math.min(0.7, 0.16 * boy), tur: "lowpass" });
  }

  /** Bir kanat vuruşu. */
  kanatVurusu(boy: number): void {
    this.hisirti({ sure: 0.26, suzgec: [300, 900 / Math.sqrt(boy)], siddet: Math.min(1.1, 0.4 + boy * 0.25), tur: "lowpass" });
  }

  /** Bir yarenin bayılması: düşen bir ses ve yere çarpma. */
  bayilma(): void {
    this.ton({ frekans: [520, 90], sure: 0.7, dalga: "triangle", siddet: 0.3 });
    this.ton({ frekans: [90, 40], sure: 0.3, dalga: "sine", siddet: 0.5, gecikme: 0.55 });
    this.hisirti({ sure: 0.25, suzgec: [700, 150], siddet: 0.3, gecikme: 0.55, tur: "lowpass" });
  }

  /** Yuva Kristali'nin fırlatılması. */
  kristalAtisi(): void {
    this.hisirti({ sure: 0.3, suzgec: [900, 3600], siddet: 0.22 });
    this.ton({ frekans: [700, 1300], sure: 0.25, dalga: "sine", siddet: 0.12 });
  }

  /** Kristalin yareni içine çekmesi. */
  kristalCekisi(): void {
    this.ton({ frekans: [300, 1700], sure: 0.4, dalga: "sine", siddet: 0.22 });
    this.hisirti({ sure: 0.4, suzgec: [600, 4200], siddet: 0.16 });
  }

  /** Kristalin her sallanışı. */
  kristalSallantisi(): void {
    this.ton({ frekans: [880, 660], sure: 0.12, dalga: "triangle", siddet: 0.2 });
    this.ton({ frekans: [1320, 990], sure: 0.1, dalga: "sine", siddet: 0.1, gecikme: 0.02 });
  }

  /** Yaren kristalde kaldı: yükselen üç nota. */
  yakalandi(): void {
    [523, 659, 784, 1047].forEach((frekans, i) => {
      this.ton({ frekans: [frekans, frekans], sure: 0.22, dalga: "triangle", siddet: 0.28, gecikme: i * 0.11 });
    });
  }

  /** Yaren kristalden çıktı ya da kristali yardı. */
  kristaldenCikis(kirdi: boolean): void {
    this.hisirti({ sure: 0.22, suzgec: [5200, 900], siddet: 0.4, tur: "highpass" });
    this.ton({ frekans: [420, 160], sure: 0.3, dalga: "sawtooth", siddet: kirdi ? 0.26 : 0.14 });
  }

  /** Seviye atlama: iki notalık kısa bir çıkış. */
  seviye(): void {
    this.ton({ frekans: [660, 660], sure: 0.14, dalga: "triangle", siddet: 0.26 });
    this.ton({ frekans: [990, 990], sure: 0.26, dalga: "triangle", siddet: 0.26, gecikme: 0.12 });
  }

  /** Evrim: uzun bir yükseliş, ardından parlak bir akor. */
  evrim(): void {
    this.ton({ frekans: [180, 1400], sure: 1.1, dalga: "sawtooth", siddet: 0.12 });
    this.hisirti({ sure: 1.1, suzgec: [300, 6000], siddet: 0.14 });
    [523, 659, 784, 1047, 1319].forEach((frekans, i) => {
      this.ton({ frekans: [frekans, frekans], sure: 0.7, dalga: "triangle", siddet: 0.2, gecikme: 1.05 + i * 0.05 });
    });
  }

  /** Arena kazanıldı: kısa bir zafer ezgisi. */
  zafer(): void {
    const notalar: Array<readonly [number, number]> = [
      [523, 0],
      [523, 0.14],
      [523, 0.28],
      [698, 0.42],
      [659, 0.7],
      [784, 0.84],
    ];
    for (const [frekans, gecikme] of notalar) {
      this.ton({ frekans: [frekans, frekans], sure: gecikme > 0.8 ? 0.6 : 0.2, dalga: "square", siddet: 0.12, gecikme });
      this.ton({ frekans: [frekans / 2, frekans / 2], sure: 0.2, dalga: "triangle", siddet: 0.16, gecikme });
    }
  }

  /** Yenilgi: alçalan iki nota. */
  yenilgi(): void {
    this.ton({ frekans: [392, 370], sure: 0.3, dalga: "triangle", siddet: 0.24 });
    this.ton({ frekans: [294, 262], sure: 0.5, dalga: "triangle", siddet: 0.24, gecikme: 0.28 });
  }

  /** Yoldaşın dövüşe salınması ya da çağrılması: kısa bir ıslık. */
  komut(): void {
    this.ton({ frekans: [900, 1500], sure: 0.1, dalga: "sine", siddet: 0.16 });
    this.ton({ frekans: [1500, 1200], sure: 0.12, dalga: "sine", siddet: 0.14, gecikme: 0.09 });
  }

  /** Yoldaşın belirmesi ya da kristaline dönmesi. */
  belirme(): void {
    this.ton({ frekans: [500, 1100], sure: 0.18, dalga: "sine", siddet: 0.16 });
    this.hisirti({ sure: 0.18, suzgec: [1500, 4500], siddet: 0.1 });
  }

  /** Pencere açma, armağan alma gibi küçük arayüz sesi. */
  tik(): void {
    this.ton({ frekans: [1100, 1500], sure: 0.07, dalga: "sine", siddet: 0.14 });
  }

  /** Eşya kazanma: iki parlak çınlama. */
  odul(): void {
    this.ton({ frekans: [1047, 1047], sure: 0.16, dalga: "sine", siddet: 0.2 });
    this.ton({ frekans: [1568, 1568], sure: 0.3, dalga: "sine", siddet: 0.2, gecikme: 0.1 });
  }
}

/** Oyunun tek ses motoru. */
export const ses = new SesMotoru();
