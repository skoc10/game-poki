# Lisanslar

Oyunun kodu ve özgün içeriği (yarenler, eğitmen, Usta Ocağı, metinler) bu depoda üretilmiştir. Bu dosya, dışarıdan alınan içeriği ve lisanslarını listeler.

## Çevre modelleri

| Paket | Sürüm | Yapımcı | Lisans | Depodaki yeri | Kullanılan |
|---|---|---|---|---|---|
| Nature Kit | 2.1 | Kenney (www.kenney.nl) | Creative Commons Zero (CC0 1.0) | `public/modeller/doga/` | 329 modelden 64'ü |
| Fantasy Town Kit | 2.0 | Kenney (www.kenney.nl) | Creative Commons Zero (CC0 1.0) | `public/modeller/kasaba/` | 167 modelden 24'ü ve ortak renk dokusu (`colormap.png`) |

- İki paket de 19 Aralık 2026'da kenney.nl'den indirildi. Lisans, her paketin içinden çıkan `License.txt` dosyasından doğrulandı; bu dosyalar modellerin yanında, `public/modeller/doga/License.txt` ve `public/modeller/kasaba/License.txt` olarak duruyor.
- CC0, içeriğin kişisel, eğitim amaçlı ve ticari projelerde serbestçe kullanılmasına izin verir; kaynak göstermek zorunlu değildir. Yine de emeğe saygı olarak burada anılıyor: modeller **Kenney** (www.kenney.nl) tarafından yapılmıştır.
- Model dosyaları değiştirilmeden kullanılır. Oyun, açılırken modelleri kendi ölçeğine getirir ve renklerini arazinin doğal tonlarına uyarlar (bkz. `src/veri/modeller.ts`).
- Paketlerin indirilen arşivleri `indirilenler/` klasöründe durur ve depoya girmez; depoda yalnızca oyunun kullandığı modeller vardır. Hangi modelin nerede kullanıldığı `src/veri/modeller.ts` içindeki katalogdadır.

## Yazılım

Yayınlanan oyunun içine giren tek kitaplık:

| Kitaplık | Lisans |
|---|---|
| Babylon.js (`@babylonjs/core`) | Apache License 2.0 |

Geliştirme araçları (TypeScript, Vite, Vitest) yalnızca derleme ve sınama sırasında kullanılır; yayınlanan oyuna girmez.

## Yeni içerik eklerken

1. Paketin lisansını kendi lisans dosyasından doğrula; yalnızca CC0 ya da onunla bağdaşan lisanslı içerik al.
2. Lisans dosyasını modellerin yanına koy.
3. Paketi bu dosyadaki tabloya ekle.
