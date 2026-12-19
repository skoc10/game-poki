export type ElementKimligi = "kor" | "ayaz" | "filiz" | "firtina" | "dalga" | "kaya";

export interface Element {
  kimlik: ElementKimligi;
  ad: string;
  /** Kısa açıklama; arayüzde elementin yanında gösterilir. */
  tanim: string;
  /** Arayüzde kullanılan renk. */
  renk: string;
}

export const ELEMENTLER: Record<ElementKimligi, Element> = {
  kor: { kimlik: "kor", ad: "Kor", tanim: "ateş", renk: "#f0703a" },
  ayaz: { kimlik: "ayaz", ad: "Ayaz", tanim: "buz", renk: "#8fd3ea" },
  filiz: { kimlik: "filiz", ad: "Filiz", tanim: "bitki", renk: "#7cc24a" },
  firtina: { kimlik: "firtina", ad: "Fırtına", tanim: "rüzgâr ve şimşek", renk: "#c7a6f2" },
  dalga: { kimlik: "dalga", ad: "Dalga", tanim: "su", renk: "#4da8ee" },
  kaya: { kimlik: "kaya", ad: "Kaya", tanim: "taş", renk: "#c2a98a" },
};

/**
 * Element çarkı. Her element çarkta kendinden sonraki iki elemente güçlü,
 * önceki iki elemente zayıftır; karşısındaki elemente ve kendine nötrdür.
 */
export const ELEMENT_CARKI: ReadonlyArray<ElementKimligi> = ["kor", "ayaz", "filiz", "firtina", "dalga", "kaya"];
