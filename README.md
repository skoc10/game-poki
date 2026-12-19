# Yaren Yolu (çalışma adı)

3D, üçüncü şahıs bakışlı, özgün bir yaratık toplama ve eğitme macerası. Bilgisayar tarayıcısında çalışır.

**Tarayıcıda oyna:** https://skoc10.github.io/game-poki/

Tasarımın tamamı ve yol haritası: [docs/oyun-plani.md](docs/oyun-plani.md)

## Durum

**A1 (ilk yaren) tamamlandı.** Oyun Usta Ocağı'nda başlıyor: üç başlangıç yareni (Korpul, Çarkıl, Tomur) minderlerinde bekliyor. Yanlarına gidip `E` ile tanışıyor, birini yoldaş seçiyorsun; seçilen yaren kapıdan çıkıp çayırda peşinden geliyor. Henüz savaş, yakalama ya da görev yok. Sıradaki aşama A2: savaş çekirdeği.

## Çalıştırma

```bash
npm install
```

```bash
npm run dev
```

Ardından tarayıcıda `http://localhost:5173` adresini aç.

## Komutlar

| Komut | İş |
|---|---|
| `npm run dev` | Geliştirme sunucusu; dosya değişince sayfa yenilenir |
| `npm test` | Otomatik testler |
| `npm run typecheck` | Tür denetimi |
| `npm run build` | Yayın derlemesi (`dist/` klasörüne) |

`main` dalına giden her değişiklik [.github/workflows/yayin.yml](.github/workflows/yayin.yml) ile sınanır, derlenir ve GitHub Pages'te yayınlanır.

## Kontroller

| Tuş | İş |
|---|---|
| `W` `A` `S` `D` ya da ok tuşları | Yürü |
| `Shift` | Koş |
| `E` | Yakındaki yarenle tanış |
| `Enter` / `Esc` | Tanışma kartında: yoldaş seç / vazgeç |
| Fare | Kamerayı çevir (ekrana tıklayınca fare oyuna kilitlenir) |
| Tekerlek | Yaklaş, uzaklaş |
| `Esc` | Fareyi serbest bırak |
| `F3` | Hata ayıklama paneli (kare hızı, konum, yoldaş) |

## Klasörler

```
src/
  cekirdek/    oyun döngüsü, girdi, kamera, matematik, ortak ağ ve malzeme yardımcıları
  dunya/       arazi, çarpışma, hareket kuralları, bitki örtüsü, gökyüzü, Usta Ocağı
  varliklar/   eğitmen, yaren ve yaren modeli üreticisi
  veri/        elementler ve yaren türleri (görünümleri dahil)
  kurallar/    görüntüden bağımsız oyun kuralları: element çarkı, iz takibi
  arayuz/      açılış ekranı, görev satırı, tanışma kartı ve diğer HTML katmanı
docs/          tasarım planı
indirilenler/  indirilen hazır model paketleri (depoya girmez)
```

Arazi yüksekliği, çarpışma, hareket, oda düzeni, element çarkı ve iz takibi kuralları görüntüden bağımsız yazılmıştır ve `*.test.ts` dosyalarıyla sınanır.

Yarenler hazır model değildir: her türün görünümü `src/veri/yarenler.ts` içinde parça parça tanımlanır ve oyun açılırken koddan kurulur.
