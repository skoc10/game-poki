import "./stil.css";

function bul<T extends HTMLElement>(kimlik: string): T {
  const eleman = document.getElementById(kimlik);
  if (!eleman) throw new Error(`Sayfada #${kimlik} bulunamadı`);
  return eleman as T;
}

/** Tanışma kartında gösterilen bilgiler. */
export interface YarenKartiBilgisi {
  ad: string;
  element: string;
  elementRengi: string;
  tanim: string;
  huy: string;
  imzaGucu: string;
}

/** Ekranın sol altındaki yoldaş panelinde gösterilenler. */
export interface YoldasBilgisi {
  ad: string;
  seviye: number;
  elementRengi: string;
  /** Canın azami cana oranı (0..1). */
  canOrani: number;
  canYazisi: string;
  /** Bir sonraki seviyeye ne kadar yaklaşıldığı (0..1). */
  deneyimOrani: number;
  /** "Dövüşte", "Dinleniyor 0:32" gibi kısa durum. */
  durum: string;
  /** Yoldaşın bildiği güçler, tuş sırasıyla. */
  gucler: ReadonlyArray<{ ad: string; kademe: number; oran: number }>;
  /** Yoldaşın yanında dışarıda duran destek yarenler. */
  destekler: ReadonlyArray<{ ad: string; seviye: number; elementRengi: string; canOrani: number }>;
}

/** Ekranın üstündeki hedef panelinde gösterilenler. */
export interface HedefBilgisi {
  ad: string;
  seviye: number;
  elementRengi: string;
  canOrani: number;
  ipucu: string;
}

/** Danışman panelinde gösterilenler. */
export interface DanismanBilgisi {
  baslik: string;
  gucler: string;
  yuzde: number;
  /** Tahminin türü; çubuğun rengini belirler. */
  tahmin: string;
  tahminYazisi: string;
  guclu: readonly string[];
  zayif: readonly string[];
  oneri: string;
}

/** Binekteyken gösterilen hız ve yükseklik. */
export interface BinekBilgisi {
  ad: string;
  hiz: string;
  /** Yükseklik; uçmayan binekte boş. */
  irtifa: string;
  ipucu: string;
}

/** Tabletle taranan yarenin bilgileri. */
export interface TaramaBilgisi {
  ad: string;
  seviye: number;
  /** Yoldaşla seviye karşılaştırması: "Yoldaşından 3 seviye yüksek". */
  fark: string;
  /** Yoldaşa göre: 1 daha güçlü, -1 daha zayıf, 0 denk. */
  farkYonu: -1 | 0 | 1;
  element: string;
  elementRengi: string;
  /** Özelliklerinden hesaplanan tek sayılık güç. */
  gucPuani: number;
  can: string;
  degerler: string;
  huy: string;
  /** Güçleri; öğrenmediklerinin yanında öğreneceği seviye yazar. */
  gucler: ReadonlyArray<{ ad: string; guc: number; not: string }>;
  /** Alfa dönüşümü, koleksiyonda olup olmadığı gibi ek notlar. */
  not: string;
}

/** Koleksiyon penceresindeki bir yaren. */
export interface KoleksiyonSatiri {
  no: number;
  ad: string;
  seviye: number;
  elementRengi: string;
  canOrani: number;
  durum: string;
  yoldas: boolean;
  /** Yoldaş yapılabilir mi (dinlenen yaren yapılamaz). */
  secilebilir: boolean;
  /** Şifa meyvesi verilebilir mi. */
  sifaVerilebilir: boolean;
  /** Destek olarak dışarıda mı. */
  destek: boolean;
  /** Destek olarak çağrılabilir mi. */
  cagrilabilir: boolean;
  /** Bildiği güçler; `bedel` null ise güç son kademededir. */
  gucler: ReadonlyArray<{ ad: string; kademe: number; bedel: number | null; alinabilir: boolean }>;
}

/** Güç kademesinin yazılışı: I, II, III... */
const KADEME_YAZISI = ["", "I", "II", "III", "IV", "V"];

/** Konuşma penceresinin içeriği. */
export interface KonusmaBilgisi {
  ust: string;
  baslik: string;
  metin: string;
  /** Başlık ve değer çiftleri: "Giriş şartı" → "2 yaren". */
  satirlar: ReadonlyArray<readonly [string, string]>;
  /** Onay düğmesinin yazısı; null ise yalnızca "Kapat" görünür. */
  onay: string | null;
}

/** Uçuşan sayının türü: verilen hasar, etkili vuruş, zayıf vuruş, bizim yarenin aldığı hasar. */
export type SayiTuru = "hasar" | "etkili" | "zayif" | "bize";

/** Bildirimin ekranda kaldığı süre (milisaniye). */
const BILDIRIM_SURESI = 3600;

/**
 * Oyunun HTML katmanı: açılış ekranı, görev satırı, etkileşim ipucu, tanışma
 * kartı, yoldaş ve hedef panelleri, çanta, koleksiyon ve konuşma pencereleri,
 * bildirim, hata ve hata ayıklama panelleri.
 */
export class Arayuz {
  readonly tuval = bul<HTMLCanvasElement>("tuval");
  private readonly baslangic = bul<HTMLDivElement>("baslangic");
  private readonly baslaDugmesi = bul<HTMLButtonElement>("basla");
  private readonly ipucu = bul<HTMLParagraphElement>("ipucu");
  private readonly gorev = bul<HTMLParagraphElement>("gorev");
  private readonly gorevMetni = bul<HTMLSpanElement>("gorev-metni");
  private readonly bildirimKutusu = bul<HTMLParagraphElement>("bildirim");
  private readonly etkilesim = bul<HTMLParagraphElement>("etkilesim");
  private readonly etkilesimMetni = bul<HTMLSpanElement>("etkilesim-metni");
  private readonly yarenKarti = bul<HTMLElement>("yaren-karti");
  private readonly hataAyiklama = bul<HTMLPreElement>("hata-ayiklama");
  private readonly hata = bul<HTMLDivElement>("hata");
  private readonly hataMetni = bul<HTMLParagraphElement>("hata-metni");

  private readonly yoldasPaneli = bul<HTMLDivElement>("yoldas");
  private readonly hedefPaneli = bul<HTMLDivElement>("hedef");
  private readonly canta = bul<HTMLParagraphElement>("canta");
  private readonly sayilar = bul<HTMLDivElement>("sayilar");
  private sinemaSayaci = 0;
  private readonly koleksiyon = bul<HTMLElement>("koleksiyon");
  private readonly konusma = bul<HTMLElement>("konusma");

  private kartIslevleri: { sec: () => void; vazgec: () => void } | null = null;
  private konusmaIslevleri: { onay?: () => void; kapat: () => void } | null = null;
  private bildirimSayaci: number | undefined;
  private sonEtkilesim: string | null = null;
  private sonYoldas = "";
  private sonHedef = "";
  private sonCanta = "";
  private readonly tablet = bul<HTMLDivElement>("tablet");
  private sonTarama = "";
  private sonDanisman = "";
  private sonBinek = "";

  constructor() {
    window.addEventListener("keydown", (olay) => {
      if (olay.code === "F3") {
        olay.preventDefault();
        this.hataAyiklama.classList.toggle("gizli");
      } else if (this.kartIslevleri && (olay.code === "Enter" || olay.code === "NumpadEnter")) {
        olay.preventDefault();
        this.kartiKapat("sec");
      } else if (this.kartIslevleri && olay.code === "Escape") {
        olay.preventDefault();
        this.kartiKapat("vazgec");
      }
    });
    bul<HTMLButtonElement>("yaren-sec").addEventListener("click", () => this.kartiKapat("sec"));
    bul<HTMLButtonElement>("yaren-vazgec").addEventListener("click", () => this.kartiKapat("vazgec"));
    bul<HTMLButtonElement>("konusma-onay").addEventListener("click", () => this.konusmayiKapat(true));
    bul<HTMLButtonElement>("konusma-kapat").addEventListener("click", () => this.konusmayiKapat(false));
  }

  /**
   * Oyun hazır olunca çağrılır: "Başla" düğmesini açar ve basılınca
   * çalışacak işlevi bağlar. O zamana kadar düğme "Yükleniyor…" der.
   */
  baslayinca(islev: () => void): void {
    this.baslaDugmesi.textContent = "Başla";
    this.baslaDugmesi.disabled = false;
    this.baslaDugmesi.addEventListener("click", () => {
      this.baslangic.classList.add("gizli");
      islev();
    });
  }

  /** "Kamerayı çevirmek için tıkla" ipucunu gösterir ya da gizler. */
  ipucuGoster(goster: boolean): void {
    this.ipucu.classList.toggle("gizli", !goster);
  }

  /** Ekranın üstündeki görev satırını yazar; null verilirse gizler. */
  gorevYaz(metin: string | null): void {
    this.gorev.classList.toggle("gizli", metin === null);
    if (metin !== null) this.gorevMetni.textContent = metin;
  }

  /** "E — …" etkileşim ipucunu gösterir; null verilirse gizler. Her karede çağrılabilir. */
  etkilesimGoster(metin: string | null): void {
    if (metin === this.sonEtkilesim) return;
    this.sonEtkilesim = metin;
    this.etkilesim.classList.toggle("gizli", metin === null);
    if (metin !== null) this.etkilesimMetni.textContent = metin;
  }

  /** Kısa süre görünüp kaybolan bildirim. */
  bildir(metin: string): void {
    this.bildirimKutusu.textContent = metin;
    this.bildirimKutusu.classList.remove("gizli");
    window.clearTimeout(this.bildirimSayaci);
    this.bildirimSayaci = window.setTimeout(() => this.bildirimKutusu.classList.add("gizli"), BILDIRIM_SURESI);
  }

  /** Oyunu durduran bir pencere açık mı: tanışma kartı, koleksiyon ya da konuşma. */
  get pencereAcik(): boolean {
    return this.kartIslevleri !== null || this.koleksiyonAcik || this.konusmaAcik;
  }

  get koleksiyonAcik(): boolean {
    return !this.koleksiyon.classList.contains("gizli");
  }

  get konusmaAcik(): boolean {
    return this.konusmaIslevleri !== null;
  }

  /** Yoldaş panelini günceller; null verilirse gizler. Her karede çağrılabilir. */
  yoldasGoster(bilgi: YoldasBilgisi | null): void {
    const ozet = bilgi
      ? JSON.stringify({ ...bilgi, gucler: bilgi.gucler.map((guc) => ({ ...guc, oran: Math.round(guc.oran * 50) })) })
      : "";
    if (ozet === this.sonYoldas) return;
    this.sonYoldas = ozet;
    this.yoldasPaneli.classList.toggle("gizli", bilgi === null);
    if (!bilgi) return;
    bul("yoldas-adi").textContent = bilgi.ad;
    bul("yoldas-seviye").textContent = `Sv ${bilgi.seviye}`;
    bul("yoldas-element").style.background = bilgi.elementRengi;
    this.cubukAyarla(bul("yoldas-can"), bilgi.canOrani, true);
    this.cubukAyarla(bul("yoldas-deneyim"), bilgi.deneyimOrani, false);
    bul("yoldas-can-yazisi").textContent = bilgi.canYazisi;
    bul("yoldas-durum").textContent = bilgi.durum;
    bul("gucler").replaceChildren(
      ...bilgi.gucler.map((guc, sira) => {
        const satir = document.createElement("p");
        satir.className = `guc${guc.oran < 1 ? " hazir-degil" : ""}`;
        const tus = document.createElement("kbd");
        tus.textContent = String(sira + 1);
        const ad = document.createElement("span");
        ad.textContent = guc.ad;
        if (guc.kademe > 1) {
          const kademe = document.createElement("span");
          kademe.className = "guc-kademesi";
          kademe.textContent = KADEME_YAZISI[guc.kademe] ?? String(guc.kademe);
          ad.append(kademe);
        }
        const cubuk = document.createElement("span");
        cubuk.className = "cubuk ince";
        const dolgu = document.createElement("span");
        dolgu.className = "cubuk-dolgu guc-dolgu";
        this.cubukAyarla(dolgu, guc.oran, false);
        cubuk.append(dolgu);
        satir.append(tus, ad, cubuk);
        return satir;
      }),
    );
    bul("destekler").replaceChildren(
      ...bilgi.destekler.map((destek) => {
        const satir = document.createElement("p");
        satir.className = "destek";
        const renk = document.createElement("span");
        renk.className = "element-rengi";
        renk.style.background = destek.elementRengi;
        const ad = document.createElement("span");
        ad.textContent = destek.ad;
        const seviye = document.createElement("span");
        seviye.className = "seviye";
        seviye.textContent = `Sv ${destek.seviye}`;
        const cubuk = document.createElement("span");
        cubuk.className = "cubuk";
        const dolgu = document.createElement("span");
        dolgu.className = "cubuk-dolgu";
        this.cubukAyarla(dolgu, destek.canOrani, true);
        cubuk.append(dolgu);
        satir.append(renk, ad, seviye, cubuk);
        return satir;
      }),
    );
  }

  /** Hedef panelini günceller; null verilirse gizler. Her karede çağrılabilir. */
  hedefGoster(bilgi: HedefBilgisi | null): void {
    const ozet = bilgi ? JSON.stringify(bilgi) : "";
    if (ozet === this.sonHedef) return;
    this.sonHedef = ozet;
    this.hedefPaneli.classList.toggle("gizli", bilgi === null);
    if (!bilgi) return;
    bul("hedef-adi").textContent = bilgi.ad;
    bul("hedef-seviye").textContent = `Sv ${bilgi.seviye}`;
    bul("hedef-element").style.background = bilgi.elementRengi;
    this.cubukAyarla(bul("hedef-can"), bilgi.canOrani, true);
    bul("hedef-ipucu").textContent = bilgi.ipucu;
  }

  /** Danışman panelini günceller; null verilirse gizler. */
  danismanGoster(bilgi: DanismanBilgisi | null): void {
    const ozet = bilgi ? JSON.stringify(bilgi) : "";
    if (ozet === this.sonDanisman) return;
    this.sonDanisman = ozet;
    bul("danisman").classList.toggle("gizli", bilgi === null);
    if (!bilgi) return;
    bul("danisman-baslik").textContent = bilgi.baslik;
    bul("danisman-gucler").textContent = bilgi.gucler;
    bul("danisman-tahmin").textContent = bilgi.tahminYazisi;
    bul("danisman-yuzde").textContent = `%${bilgi.yuzde}`;
    const dolgu = bul("danisman-cubuk");
    dolgu.style.transform = `scaleX(${bilgi.yuzde / 100})`;
    bul("danisman").dataset.tahmin = bilgi.tahmin;
    const maddeler = (yonler: readonly string[], sinif: string): HTMLLIElement[] =>
      yonler.map((yon) => {
        const madde = document.createElement("li");
        madde.className = sinif;
        madde.textContent = yon;
        return madde;
      });
    bul("danisman-yonler").replaceChildren(...maddeler(bilgi.guclu, "arti"), ...maddeler(bilgi.zayif, "eksi"));
    bul("danisman-oneri").textContent = bilgi.oneri;
  }

  /** Binekteyken hızı ve yüksekliği gösterir; null verilirse gizler. */
  binekGoster(bilgi: BinekBilgisi | null): void {
    const ozet = bilgi ? JSON.stringify(bilgi) : "";
    if (ozet === this.sonBinek) return;
    this.sonBinek = ozet;
    bul("binek").classList.toggle("gizli", bilgi === null);
    if (!bilgi) return;
    bul("binek-hiz").textContent = bilgi.hiz;
    bul("binek-irtifa").textContent = bilgi.irtifa;
    bul("binek-irtifa").classList.toggle("gizli", bilgi.irtifa === "");
    bul("binek-ipucu").textContent = bilgi.ipucu;
  }

  /** Tablet tarama ekranını açar ya da kapatır. */
  taramaAc(acik: boolean): void {
    this.tablet.classList.toggle("gizli", !acik);
    if (!acik) this.taramaYaz(null);
  }

  get taramaAcik(): boolean {
    return !this.tablet.classList.contains("gizli");
  }

  /** İmlecin altındaki yarenin bilgilerini yazar; null verilirse "yaren yok" durumuna döner. */
  taramaYaz(bilgi: TaramaBilgisi | null): void {
    const ozet = bilgi ? JSON.stringify(bilgi) : "";
    if (ozet === this.sonTarama) return;
    this.sonTarama = ozet;
    bul("tablet-bilgi").classList.toggle("gizli", bilgi === null);
    bul("tablet-ipucu").classList.toggle("gizli", bilgi !== null);
    bul("tablet-nisan").classList.toggle("kilitli", bilgi !== null);
    if (!bilgi) return;
    bul("tablet-adi").textContent = bilgi.ad;
    bul("tablet-seviye").textContent = `Sv ${bilgi.seviye}`;
    bul("tablet-element-rengi").style.background = bilgi.elementRengi;
    const fark = bul("tablet-fark");
    fark.textContent = bilgi.fark;
    fark.dataset.yon = String(bilgi.farkYonu);
    bul("tablet-element").textContent = bilgi.element;
    bul("tablet-guc-puani").textContent = String(bilgi.gucPuani);
    bul("tablet-can").textContent = bilgi.can;
    bul("tablet-degerler").textContent = bilgi.degerler;
    bul("tablet-huy").textContent = bilgi.huy;
    bul("tablet-gucler").replaceChildren(
      ...bilgi.gucler.map((guc) => {
        const satir = document.createElement("li");
        const ad = document.createElement("span");
        ad.textContent = guc.ad;
        const deger = document.createElement("span");
        deger.className = "tablet-guc-degeri";
        deger.textContent = guc.not ? `${guc.guc} · ${guc.not}` : String(guc.guc);
        if (guc.not) satir.classList.add("ogrenilmemis");
        satir.append(ad, deger);
        return satir;
      }),
    );
    const not = bul("tablet-not");
    not.textContent = bilgi.not;
    not.classList.toggle("gizli", bilgi.not === "");
  }

  /** Çantadaki eşya sayılarını yazar; null verilirse çantayı gizler. */
  cantaGoster(icerik: { kristal: number; sifa: number; oz: number; odun: number; yaren: number } | null): void {
    const ozet = icerik ? `${icerik.kristal}/${icerik.sifa}/${icerik.oz}/${icerik.odun}/${icerik.yaren}` : "";
    if (ozet === this.sonCanta) return;
    this.sonCanta = ozet;
    this.canta.classList.toggle("gizli", icerik === null);
    if (!icerik) return;
    bul("canta-kristal").textContent = String(icerik.kristal);
    bul("canta-sifa").textContent = String(icerik.sifa);
    bul("canta-oz").textContent = String(icerik.oz);
    bul("canta-odun").textContent = String(icerik.odun);
    bul("canta-odun-kalemi").classList.toggle("gizli", icerik.odun === 0);
    bul("canta-yaren").textContent = String(icerik.yaren);
  }

  /** Ekranı bir an için parlatır: güçlü darbelerde beyaz, bize gelen darbede kırmızı. */
  parla(tur: "beyaz" | "kirmizi"): void {
    const eleman = bul("parlama");
    eleman.className = "parlama";
    // Sınıf yeniden eklenmeden önce çizim tetiklenir ki canlandırma baştan oynasın.
    void eleman.offsetWidth;
    eleman.classList.add(tur, "oynuyor");
  }

  /** Ekranın altına ve üstüne sinema şeritleri indirir; verilen süre sonunda kaldırır. */
  sinema(sure: number): void {
    const eleman = bul("seritler");
    eleman.classList.add("acik");
    window.clearTimeout(this.sinemaSayaci);
    this.sinemaSayaci = window.setTimeout(() => eleman.classList.remove("acik"), sure * 1000);
  }

  /** Yarenin söylediği adı, başının üstünde küçük bir konuşma balonunda gösterir. */
  sozGoster(x: number, y: number, soz: string): void {
    const eleman = document.createElement("span");
    eleman.className = "soz";
    eleman.textContent = soz;
    eleman.style.left = `${x}px`;
    eleman.style.top = `${y}px`;
    this.sayilar.append(eleman);
    window.setTimeout(() => eleman.remove(), 1500);
  }

  /** Ekranın verilen noktasında yükselip kaybolan bir sayı ya da kısa yazı gösterir. */
  sayiGoster(x: number, y: number, metin: string, tur: SayiTuru): void {
    const eleman = document.createElement("span");
    eleman.className = `sayi ${tur}`;
    eleman.textContent = metin;
    eleman.style.left = `${x}px`;
    eleman.style.top = `${y}px`;
    this.sayilar.append(eleman);
    window.setTimeout(() => eleman.remove(), 950);
  }

  /**
   * Koleksiyon penceresini açar ya da içeriğini yeniler.
   * @param islevler Bir yarene tıklanınca `sec`, şifa düğmesine basılınca `sifa`, destek
   *   düğmesine basılınca `destek`, bir gücün düğmesine basılınca `gelistir` çağrılır.
   */
  koleksiyonAc(
    ozet: string,
    satirlar: ReadonlyArray<KoleksiyonSatiri>,
    islevler: {
      sec: (no: number) => void;
      sifa: (no: number) => void;
      destek: (no: number) => void;
      gelistir: (no: number, sira: number) => void;
    },
  ): void {
    // İçerik yenilenirken liste başa sarmasın.
    const kaydirma = bul("koleksiyon-listesi").scrollTop;
    bul("koleksiyon-ozeti").textContent = ozet;
    const liste = bul<HTMLOListElement>("koleksiyon-listesi");
    liste.replaceChildren(
      ...satirlar.map((satir, sira) => {
        const madde = document.createElement("li");
        const dugme = document.createElement("button");
        dugme.type = "button";
        dugme.className = `yaren-satiri${satir.yoldas ? " secili" : ""}`;
        dugme.disabled = !satir.secilebilir;
        dugme.addEventListener("click", () => islevler.sec(satir.no));

        const siraYazisi = document.createElement("span");
        siraYazisi.className = "sira";
        siraYazisi.textContent = String(sira + 1);
        const kim = document.createElement("span");
        kim.className = "kim";
        const renk = document.createElement("span");
        renk.className = "element-rengi";
        renk.style.background = satir.elementRengi;
        const ad = document.createElement("span");
        ad.textContent = satir.ad;
        const seviye = document.createElement("span");
        seviye.className = "seviye";
        seviye.textContent = `Sv ${satir.seviye}`;
        kim.append(renk, ad, seviye);
        const durum = document.createElement("span");
        durum.className = "durum";
        durum.textContent = satir.durum;
        const cubuk = document.createElement("span");
        cubuk.className = "cubuk";
        const dolgu = document.createElement("span");
        dolgu.className = "cubuk-dolgu";
        this.cubukAyarla(dolgu, satir.canOrani, true);
        cubuk.append(dolgu);
        dugme.append(siraYazisi, kim, durum, cubuk);
        madde.append(dugme);

        if (satir.sifaVerilebilir) {
          const sifa = document.createElement("button");
          sifa.type = "button";
          sifa.className = "ikincil sifa-dugmesi";
          sifa.textContent = "Şifa ver";
          sifa.addEventListener("click", () => islevler.sifa(satir.no));
          madde.append(sifa);
        }
        if (satir.destek || satir.cagrilabilir) {
          const destek = document.createElement("button");
          destek.type = "button";
          destek.className = "ikincil sifa-dugmesi";
          destek.textContent = satir.destek ? "Geri al" : "Sahaya çağır";
          destek.addEventListener("click", () => islevler.destek(satir.no));
          madde.append(destek);
        }
        const gucler = document.createElement("div");
        gucler.className = "guc-satirlari";
        satir.gucler.forEach((guc, gucSirasi) => {
          const gelistir = document.createElement("button");
          gelistir.type = "button";
          gelistir.className = "ikincil guc-dugmesi";
          gelistir.disabled = !guc.alinabilir;
          gelistir.title = guc.bedel === null ? "Son kademede" : `Geliştir: ${guc.bedel} Güç Özü`;
          gelistir.append(`${guc.ad} ${KADEME_YAZISI[guc.kademe] ?? guc.kademe}`);
          const bedel = document.createElement("span");
          bedel.className = "bedel";
          bedel.textContent = guc.bedel === null ? "tam" : `▲ ${guc.bedel} öz`;
          gelistir.append(bedel);
          gelistir.addEventListener("click", () => islevler.gelistir(satir.no, gucSirasi));
          gucler.append(gelistir);
        });
        madde.append(gucler);
        return madde;
      }),
    );
    liste.scrollTop = kaydirma;
    this.koleksiyon.classList.remove("gizli");
  }

  koleksiyonKapat(): void {
    this.koleksiyon.classList.add("gizli");
  }

  /**
   * Konuşma penceresini açar. Onay düğmesine basılınca `onay`, pencere
   * başka yolla kapanınca `kapat` çağrılır.
   */
  konusmaAc(bilgi: KonusmaBilgisi, islevler: { onay?: () => void; kapat: () => void }): void {
    bul("konusma-ust").textContent = bilgi.ust;
    bul("konusma-basligi").textContent = bilgi.baslik;
    bul("konusma-metni").textContent = bilgi.metin;
    bul("konusma-satirlari").replaceChildren(
      ...bilgi.satirlar.map(([baslik, deger]) => {
        const satir = document.createElement("div");
        const dt = document.createElement("dt");
        dt.textContent = baslik;
        const dd = document.createElement("dd");
        dd.textContent = deger;
        satir.append(dt, dd);
        return satir;
      }),
    );
    const onay = bul<HTMLButtonElement>("konusma-onay");
    onay.classList.toggle("gizli", bilgi.onay === null);
    if (bilgi.onay !== null) {
      const tus = document.createElement("kbd");
      tus.textContent = "Enter";
      onay.replaceChildren(bilgi.onay, " ", tus);
    }
    this.konusmaIslevleri = islevler;
    this.konusma.classList.remove("gizli");
  }

  /**
   * Konuşma penceresini kapatır.
   * @param onayla true ise ve pencerede onay düğmesi varsa `onay`, yoksa `kapat` çağrılır.
   */
  konusmayiKapat(onayla: boolean): void {
    const islevler = this.konusmaIslevleri;
    if (!islevler) return;
    this.konusmaIslevleri = null;
    this.konusma.classList.add("gizli");
    if (onayla && islevler.onay) islevler.onay();
    else islevler.kapat();
  }

  /** Bir çubuğun doluluğunu ayarlar; can çubuklarında azaldıkça renk değişir. */
  private cubukAyarla(dolgu: HTMLElement, oran: number, canCubugu: boolean): void {
    const sinirli = Math.min(1, Math.max(0, oran));
    dolgu.style.transform = `scaleX(${sinirli.toFixed(3)})`;
    if (canCubugu) {
      dolgu.classList.toggle("orta", sinirli <= 0.5 && sinirli > 0.22);
      dolgu.classList.toggle("az", sinirli <= 0.22);
    }
  }

  /**
   * Bir yarenin tanışma kartını açar. Oyuncu Enter'a ya da "Yoldaşım olsun"a
   * basarsa `sec`, Esc'ye ya da "Vazgeç"e basarsa `vazgec` çağrılır.
   */
  yarenKartiAc(bilgi: YarenKartiBilgisi, islevler: { sec: () => void; vazgec: () => void }): void {
    bul("yaren-adi").textContent = bilgi.ad;
    bul("yaren-element").textContent = bilgi.element;
    bul("yaren-element-rengi").style.background = bilgi.elementRengi;
    bul("yaren-tanimi").textContent = bilgi.tanim;
    bul("yaren-huyu").textContent = bilgi.huy;
    bul("yaren-gucu").textContent = bilgi.imzaGucu;
    this.kartIslevleri = islevler;
    this.yarenKarti.classList.remove("gizli");
  }

  private kartiKapat(sonuc: "sec" | "vazgec"): void {
    const islevler = this.kartIslevleri;
    if (!islevler) return;
    this.kartIslevleri = null;
    this.yarenKarti.classList.add("gizli");
    islevler[sonuc]();
  }

  get hataAyiklamaAcik(): boolean {
    return !this.hataAyiklama.classList.contains("gizli");
  }

  hataAyiklamaYaz(metin: string): void {
    this.hataAyiklama.textContent = metin;
  }

  /** Oyun açılamadığında oyuncuya nedenini söyler. */
  hataGoster(mesaj: string): void {
    this.baslangic.classList.add("gizli");
    this.hataMetni.textContent = mesaj;
    this.hata.classList.remove("gizli");
  }
}
