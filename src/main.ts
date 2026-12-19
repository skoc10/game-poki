import { Arayuz } from "./arayuz/arayuz";
import { Oyun } from "./cekirdek/oyun";

const arayuz = new Arayuz();

try {
  const oyun = new Oyun(arayuz);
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
