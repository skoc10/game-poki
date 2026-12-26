import { Arayuz } from "./arayuz/arayuz";
import { Oyun } from "./cekirdek/oyun";
import { yontularHazir } from "./varliklar/yontuDeposu";
import { modelleriYukle, type ModelKutuphanesi } from "./dunya/modelKutuphanesi";

const arayuz = new Arayuz();

async function baslat(): Promise<void> {
  let modeller: ModelKutuphanesi;
  try {
    modeller = await modelleriYukle();
  } catch (hata) {
    console.error(hata);
    arayuz.hataGoster("Oyunun dosyaları indirilemedi. İnternet bağlantını denetleyip sayfayı yenile.");
    return;
  }

  try {
    const oyun = new Oyun(arayuz, modeller);
    if (import.meta.env.DEV) {
      // Geliştirme sırasında tarayıcı konsolundan incelemek için.
      (window as unknown as { oyun: Oyun }).oyun = oyun;
    }
    // Yarenlerin gövdeleri açılışta yontulur; ilk karelerde yakındakiler belli olur,
    // onlar hazır olmadan oyuna girilmez. Uzaktakiler oyun sürerken tamamlanır.
    for (let i = 0; i < 2; i++) await new Promise((kare) => requestAnimationFrame(kare));
    await yontularHazir();
    arayuz.baslayinca(() => oyun.basla());
  } catch (hata) {
    console.error(hata);
    arayuz.hataGoster(
      "Oyun başlatılamadı. Tarayıcının 3D grafik (WebGL 2) desteği kapalı olabilir; güncel bir Chrome, Edge, Firefox ya da Safari ile yeniden dene.",
    );
  }
}

void baslat();
