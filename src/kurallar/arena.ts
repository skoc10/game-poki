import type { Odul } from "./koleksiyon";

/** Arenaya girişi engelleyen şey; engel yoksa null. */
export type GirisEngeli = "yarenAz" | "dovusecekYok" | null;

export interface GirisDurumu {
  girebilir: boolean;
  neden: GirisEngeli;
  /** Giriş şartına ulaşmak için yakalanması gereken yaren sayısı. */
  eksik: number;
}

/**
 * Oyuncu arenada meydan okuyabilir mi? Koleksiyonunda yeterince yaren olmalı
 * ve en az biri dövüşebilecek durumda olmalıdır.
 */
export function girisDurumu(gerekenYaren: number, yarenSayisi: number, dovusebilenSayisi: number): GirisDurumu {
  const eksik = Math.max(0, gerekenYaren - yarenSayisi);
  if (eksik > 0) return { girebilir: false, neden: "yarenAz", eksik };
  if (dovusebilenSayisi <= 0) return { girebilir: false, neden: "dovusecekYok", eksik: 0 };
  return { girebilir: true, neden: null, eksik: 0 };
}

/** Arenayı kazanınca verilen eşyalar: ilk kazanışta asıl ödül, sonrakilerde küçük ödül. */
export function arenaOdulu(arena: { odul: Odul; tekrarOdulu: Odul }, oncekiKazanma: number): Odul {
  return oncekiKazanma > 0 ? arena.tekrarOdulu : arena.odul;
}

/** Meydan okumanın, bir dövüş bittikten sonraki durumu. */
export type MeydanDurumu = "siradaki" | "kazanildi" | "yarenBekleniyor" | "kaybedildi";

/**
 * Arenadaki bir dövüş bitince meydan okumanın nasıl süreceğini söyler.
 * @param kazandi Oyuncunun yareni bu dövüşü kazandı mı.
 * @param kalanRakip Bu dövüşten sonra yenilmemiş kaç arena yareni kaldığı.
 * @param dovusebilenSayisi Oyuncunun dövüşebilecek durumdaki yaren sayısı.
 */
export function meydanDurumu(kazandi: boolean, kalanRakip: number, dovusebilenSayisi: number): MeydanDurumu {
  if (kazandi) return kalanRakip > 0 ? "siradaki" : "kazanildi";
  return dovusebilenSayisi > 0 ? "yarenBekleniyor" : "kaybedildi";
}
