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

/** Bildirimin ekranda kaldığı süre (milisaniye). */
const BILDIRIM_SURESI = 3600;

/**
 * Oyunun HTML katmanı: açılış ekranı, görev satırı, etkileşim ipucu, tanışma
 * kartı, bildirim, hata ve hata ayıklama panelleri.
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

  private kartIslevleri: { sec: () => void; vazgec: () => void } | null = null;
  private bildirimSayaci: number | undefined;
  private sonEtkilesim: string | null = null;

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
  }

  /** Oyuncu "Başla" düğmesine basınca çağrılacak işlevi bağlar. */
  baslayinca(islev: () => void): void {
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

  /** Tanışma kartı açık mı. */
  get kartAcik(): boolean {
    return this.kartIslevleri !== null;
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
