import { Arayuz } from "./arayuz/arayuz";
import { Oyun } from "./cekirdek/oyun";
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
    arayuz.baslayinca(() => oyun.basla());
    if (import.meta.env.DEV) {
      // Geliştirme sırasında tarayıcı konsolundan incelemek için.
      (window as unknown as { oyun: Oyun }).oyun = oyun;
    }
  } catch (hata) {
    console.error(hata);
    arayuz.hataGoster(
      "Oyun başlatılamadı. Tarayıcının 3D grafik (WebGL 2) desteği kapalı olabilir; güncel bir Chrome, Edge, Firefox ya da Safari ile yeniden dene.",
    );
  }
}

void baslat();
