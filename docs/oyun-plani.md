# Yaren Yolu (çalışma adı) — Oyun Tasarım Planı

Durum: üçüncü taslak, 19 Aralık 2026. Savaşın temel kuralları belirlendi; sürüler, tek kristalle başlama, koleksiyon, evler ve arenalar eklendi; sayısal değerler, ekonomi ve isimler henüz kesinleşmedi (bkz. [Açık kararlar](#15-açık-kararlar)). Geliştirmede A0 ve A1 aşamaları tamamlandı (bkz. [Yol haritası](#14-yol-haritası)).

## 1. Oyunun kimliği

3D, üçüncü şahıs bakışlı bir yaratık toplama ve eğitme macerası. Oyuncu genç bir eğitmendir: ilk yaratığını seçer, dünyaya çıkar, yaratıkları kendilerine özgü yollarla kazanır, yolda rakip eğitmenlerle dövüşür ve Büyük Turnuva'ya hazırlanır.

Oyun tamamen özgündür: kendi dünyası, kendi yaratıkları, kendi karakterleri ve kendi isimleri vardır. Var olan hiçbir oyunun veya çizgi filmin yaratığı, karakteri, ismi ya da görseli kullanılmaz. Ortak olan yalnızca türdür (yaratık toplama, eğitme, evrim, turnuva).

Bu belgedeki bütün isimler taslaktır ve değiştirilebilir.

| Kavram | Oyundaki adı (taslak) |
|---|---|
| Yaratıklar | Yaren |
| Yakalama aracı | Yuva Kristali |
| Kazanılan yarenlerin tamamı | Koleksiyon |
| Yerleşim | Oba |
| Bilgi tableti | İzci Tableti |
| Başlangıç yeri | Usta Ocağı |
| Bölge ödülü | Mühür |
| Final | Doruk Turnuvası |

## 2. Verilen kararlar

| Konu | Karar |
|---|---|
| Savaş | Gerçek zamanlı aksiyon |
| Savaşta kontrol | Oyuncu eğitmeni yönetir, yaratığa komut verir |
| Görünüm | 3D, üçüncü şahıs |
| Platform | Sadece bilgisayar (klavye + fare), tarayıcıda çalışır |
| Motor | Babylon.js + TypeScript |
| Görseller | Çevre için hazır ücretsiz (CC0) modeller; yaratıklar ve karakterler kodla üretilen özgün modeller; yarenler organik gövdeli ve dokulu, çevre low-poly |
| Dil | Sadece Türkçe |
| İlk sürüm kapsamı | 3 bölge, 30 yaratık formu, 9 rakip eğitmen, tam turnuva |
| Sahadaki yaren sayısı | Bire bir; bayılanın yerine sıradaki çıkar |
| Eğitmenin durumu | Dövüşte güvende, hasar almaz |
| Komut yokken | Yaren kendi başına temel vuruş yapar; güçleri yalnızca komutla atar |
| Yenilgi | Konağa dönüş yok; bayılan yaren bir süre dinlenmek zorunda |
| Dövüşe giren yaren sayısı | Rakibe göre 1–3 |
| Dövüşte eşya | Yok; eşyalar yalnızca dövüş dışında kullanılır |
| Söz dinleme | Bağı düşük yaren bazen komutu dinlemez |
| Özellik gelişimi | Kullanıma göre; puan dağıtma yok |
| Yabanıl yarenler | Türüne göre tek başına ya da sürü halinde dolaşır |
| Başlangıç kristali | Tek bir Yuva Kristali; fazlası arenalardan ve obalardan kazanılır |
| İlk yakalamalar | Yoldaşla dövüşüp zayıflatılır, sonra kristal atılır |
| Seviye | Her yarenin seviyesi ve deneyimi kendine aittir |
| Arenalar | Yeterli sayıda yareni olan girer; arenanın yarenlerini yenen eşya kazanır |

## 3. Oyun döngüsü

1. **Usta Ocağı.** Oyun bir odada başlar. Odada üç başlangıç yareni bekler; oyuncu birini seçer, İzci Tableti'ni ve tek bir Yuva Kristali'ni alır.
2. **Keşif.** Dış dünyada yarenler özgürce dolaşır: kimi tür tek başına gezer, kimi sürü halinde. Oyuncu tabletle tarar, hangisini kazanmak istediğine karar verir.
3. **Kazanma.** Oyuncu yoldaşını yabanıl yarenin üstüne salar, onu zayıflatır ve Yuva Kristali'ni atar; tutulan yaren koleksiyona girer. İleride her mizacın kendine özgü kazanma yolu da eklenir: kimi bir iyilik ister, kimi bir bilmece.
4. **Dövüş.** Yolda karşılaşılan eğitmenlerle yaren dövüşleri yapılır.
5. **Arenalar.** Haritanın çeşitli yerlerinde obalar ve arenalar vardır. Koleksiyonunda yeterli sayıda yaren olan eğitmen arenaya girer; arenanın yarenlerini yenince eşya (en başta yeni Yuva Kristalleri) kazanır.
6. **Gelişim.** Yarenler kullanıldıkça güçlenir, yeni güçler öğrenir ve evrilir. Eğitmenin kendi becerileri de gelişir.
7. **Mühürler.** Her bölgenin ustası yenilince bir mühür kazanılır.
8. **Doruk Turnuvası.** Üç mühür ve yeterli seviye ile turnuvaya girilir; rakipler tur tur güçlenir.

## 4. Yaren sistemi

### 4.1 Elementler

Altı element bir çark oluşturur. Her element çarkta kendinden sonraki iki elemente güçlüdür, önceki iki elemente zayıftır.

| Element | Güçlü olduğu | Zayıf olduğu |
|---|---|---|
| Kor (ateş) | Ayaz, Filiz | Dalga, Kaya |
| Ayaz (buz) | Filiz, Fırtına | Kaya, Kor |
| Filiz (bitki) | Fırtına, Dalga | Kor, Ayaz |
| Fırtına (rüzgâr, şimşek) | Dalga, Kaya | Ayaz, Filiz |
| Dalga (su) | Kaya, Kor | Filiz, Fırtına |
| Kaya (taş) | Kor, Ayaz | Fırtına, Dalga |

### 4.2 Özellikler

| Özellik | Etkisi | Nasıl gelişir |
|---|---|---|
| Can | Dayanabileceği toplam hasar | Dövüşte geçirilen süre |
| Saldırı | Güçlerin verdiği hasar | Verilen hasar |
| Savunma | Alınan hasarı azaltır | Alınan ve atlatılan hasar |
| Hız | Hareket, kaçınma ve güç hazırlama süresi | Başarılı kaçınmalar |
| Enerji | Güç atmak için harcanan havuz ve dolma hızı | Atılan güç sayısı |

Her yarenin seviyesi ve deneyimi kendine aittir; takımdaki yarenler ayrı ayrı seviye atlar. Deneyimi yalnızca o dövüşe girmiş yaren kazanır. Yabanıl yarenlerin de seviyesi vardır: yaşadıkları yere göre değişir ve yakalanan yaren o seviyeyle koleksiyona girer. Seviye atlayan yarenin bütün özellikleri biraz artar.

Seviye, dövüşlerden gelen deneyimle artar. Özellikler ise ayrıca kullanıma göre gelişir: çok saldıran yarenin Saldırısı, çok darbe yiyen yarenin Savunması daha hızlı büyür. Böylece aynı türden iki yaren, nasıl oynandığına göre farklılaşır.

Kazanılan dövüş tam deneyim ve bağ puanı verir. Kaybedilen dövüş daha az deneyim verir ama o dövüşte yapılan çalışmanın özellik kazancı yine sayılır; yani yenilmek de geliştirir, sadece daha yavaş.

### 4.3 Mizaç

Mizaç, yarenin nasıl kazanılacağını belirler.

| Mizaç | Davranış | Kazanma yolu |
|---|---|---|
| Uysal | Yaklaşılınca kaçmaz | Bir iyilik ya da hediye: sevdiği yiyeceği bulmak, yuvasını onarmak |
| Ürkek | Görünce kaçar, saklanır | Gizlice yaklaşmak, iz sürmek, doğru saati ve havayı beklemek |
| İnatçı | Yerinden kıpırdamaz, meydan okur | Bilmece ya da sınav: kaya düzeni, itiş düellosu, yankı sırası |
| Yırtıcı | Görünce saldırır | Kristali kırıp çıkar; önce dövüşte zayıflatılmalı |
| Dev | Çok büyük, yavaş, güçlü | Çok aşamalı görev; kristale sığmaz, dışarıda yaşar |

### 4.4 Boy ve taşınma

- **Kristalde yaşayanlar.** Çoğu yaren Yuva Kristali'nde taşınır, dövüşte dışarı çağrılır.
- **Yoldaş.** Oyuncu takımdan bir yareni dışarıda, yanında yürütebilir. Bazı yarenler kristali sevmez ve her zaman dışarıda durur.
- **Devler.** Kristale sığmaz. Açık dünyada oyuncunun peşinden gelir, dar yerlerin (mağara, ev) girişinde bekler, ıslıkla dövüşe çağrılır.

### 4.5 Binekler

Devlere, iri uçanlara ve sırtı uygun yarenlere (Dalgeyik, Kılıçay) binilir; Binicilik becerisi henüz aranmıyor. Bineğin yanında `R` tuşuna basılır.

- **Yüzme ve dalış bineği** göl ve nehirleri, su altı geçitlerini açar.
- **Uçuş bineği** uçurumları, zirveleri ve bölgeler arası hızlı yolculuğu açar.

Binmek için eğitmenin Binicilik becerisinin o türe yetmesi gerekir. Böylece dünya, kazanılan yarenlerle kademe kademe açılır.

### 4.6 Evrim

Evrim için üç şart birlikte aranır: belirli bir seviye, yeterli bağ ve o türe özgü bir özellik eşiği (örneğin Savunma ya da Hız). Sadece seviye atlamak yetmez; yarenin gerçekten kullanılarak gelişmiş olması gerekir. Şartlar tabletten görülür.

### 4.7 Sürüler ve yaşam alanları

Yabanıl yarenler haritada belirli yaşam alanlarında doğar ve orada dolaşır. Her türün bir dolaşma biçimi vardır:

- **Tekil.** Tek başına gezer; alanında ağır ağır dolaşır, durup çevresine bakar.
- **Sürü.** Türün birkaç üyesi birlikte doğar. Sürünün bir öncüsü vardır; öteki üyeler onun çevresinde, birbirine çarpmadan yürür. Öncü yakalanır ya da bayılırsa sürüden bir başkası öncü olur.

Sürünün oyuncuya tepkisi mizacına bağlıdır: uysal sürü otlamayı sürdürür, ürkek sürü hep birlikte kaçıp uzakta yeniden toplanır, yırtıcılar yaklaşana saldırır. Sürüden bir üyeye saldırılınca uysal sürünün geri kalanı uzaklaşır; yırtıcı sürü üyesini savunur.

Bir alandaki yaren yakalanır ya da bayılırsa, oyuncu oradan uzaklaştıktan bir süre sonra yerine yenisi gelir.

Çayırova'nın ilk yaşam alanları:

| Tür | Dolaşma | Yer | Seviye |
|---|---|---|---|
| Pıtrak | Sürü (4–6) | Usta Ocağı'nın çevresindeki çayırlar | 2–4 |
| Yelpir | Sürü (3–5) | Rüzgârlı sırtlar | 4–6 |
| Tıkır | Tekil | Eski taşların ve kayalıkların çevresi | 5–7 |
| Çıngı | Tekil | Göl sırtı ve kuru yamaçlar | 6–8 |

## 5. Güçler

### 5.1 Dört yuva

> **Şu anki sürüm:** her yarenin üç gücü vardır (`1` `2` `3`): türünün imza gücü, 6. seviyede öğrenilen seri atış ve 12. seviyede öğrenilen ağır güç; son ikisi elementine göre belirlenir. Güçler kullanımla değil, **Güç Özü** harcanarak geliştirilir (beş kademe, kademe başına +%15 hasar; bedel kademe × 2 öz). Güç Özü yabanıl yarenleri yenmekten (dev: 3), yakalamaktan ve arenalardan gelir. Aşağıdaki dört yuvalı, ustalıklı tasarım A6'nın hedefidir.

Her yarenin dövüşte kullanabileceği dört güç yuvası vardır. Yaren zamanla dörtten fazla güç öğrenir; hangi dördünün takılı olacağını oyuncu dövüş dışında seçer.

### 5.2 Güçlerin gelişmesi

- **Ustalık.** Bir güç kullanıldıkça ustalığı artar (I, II, III). Her kademede hasarı artar ya da bekleme süresi kısalır.
- **Gelişmiş hal.** Ustalık III olunca gücün gelişmiş hali açılır ve aynı yuvaya onun yerine takılabilir.
- **Yeni güçler.** Seviye ve özellik eşikleriyle açılır.

Yani yeni güçler satın alınmaz; yaren kullanıldıkça kazanılır.

### 5.3 Örnek: Su Çarkı

Çarkıl'ın imza gücü. Çarkıl kuyruğunu döndürür, etrafında su halkaları belirir, halkalar birleşip dönen bir çarka dönüşür ve hedefe doğru yuvarlanır. Çarptığında hasar verir ve hedefi kısa süre yavaşlatır.

| Kademe | Ad | Fark |
|---|---|---|
| Temel | Su Çarkı | Tek çark, düz gider |
| Gelişmiş | Çifte Çark | İki çark, iki yandan kıskaca alır |
| Usta | Girdap Çarkı | Çarptığı yerde girdap bırakır, alan hasarı verir |

### 5.4 Güç tipleri

| Tip | Davranış |
|---|---|
| Mermi | Hedefe doğru giden etki (Su Çarkı gibi) |
| Alan | Bir bölgeyi kaplar, içindekilere hasar verir |
| Atılma | Yaren hedefe hızla atılır, yakın darbe vurur |
| Kalkan | Kısa süre hasarı azaltır ya da yansıtır |
| Tuzak | Yerde kalır, üstüne basanı etkiler |

Her gücün şu değerleri vardır: element, güç, enerji bedeli, hazırlama süresi, bekleme süresi, menzil.

## 6. Savaş

### 6.1 Akış

Savaş ayrı bir ekrana geçmez; açık dünyada, olduğu yerde başlar. Eğitmen dövüşlerinde yerde bir düello halkası belirir, yabani yarenlerle dövüş serbest alanda olur.

Oyuncu eğitmeni yönetir. Eğitmen dövüşte hasar almaz; işi iyi görebileceği bir yerde durup komut vermektir.

Sahada her taraftan tek yaren bulunur. Yaren kendi başına hareket eder: rakibe göre konum alır, menzilini korur ve zayıf temel vuruşlar yapar. Dört gücünü ise yalnızca komut gelince kullanır. Oyuncunun komutları:

| Komut | Tuş | Ne olur |
|---|---|---|
| Güç at | `1` `2` `3` `4` | Yaren kilitli hedefe o gücü hazırlayıp atar |
| Kaçın | `Boşluk` | Yaren yana sıçrar; tam zamanında verilirse hasar almaz ve enerji kazanır |
| Duruş değiştir | `Z` | Saldırgan (yakına girer) ile Temkinli (mesafe korur) arasında geçer |
| Hedef değiştir | Fare tekerleği | Kilitli hedefi değiştirir |
| Yaren değiştir | `Tab` | Sahadakini geri çağırır, başkasını gönderir (bekleme süreli) |
| Kristal at | `Q` | Yabani yarene Yuva Kristali fırlatır |

Enerji zamanla dolar; her gücün ayrıca kendi bekleme süresi vardır. Dövüşü kazandıran şey doğru gücü doğru anda seçmek, rakibin büyük saldırısını görüp kaçın komutunu zamanında vermek ve element üstünlüğünü kullanmaktır.

### 6.2 Hasar (taslak)

Hasar = gücün değeri × (saldıranın Saldırısı ÷ savunanın Savunması) × element çarpanı × ustalık çarpanı.

Element çarpanı: güçlüyse 1,5; nötrse 1; zayıfsa 0,67.

### 6.3 Dövüşe giren yaren sayısı

- **Eğitmen dövüşleri:** rakibe göre değişir. Yol eğitmenleri 1 ya da 2, bölge ustaları ve turnuva rakipleri 3 yarenle dövüşür. Oyuncu dövüş başında aynı sayıda yaren seçer.
- **Yabani yarenler:** oyuncu, o an dinlenmede olmayan bütün yarenlerini sırayla kullanabilir.
- **Destekler (eklendi):** yoldaşın yanına iki destek yaren daha çağrılabilir (`G`; `B` geri alır), yani aynı anda en çok üç yaren dışarıdadır. Yabanıl dövüşlerde üçü birlikte dövüşür: oyuncu yoldaşa komut verir, destekler güçlerini kendileri kullanır. Rakip, en çok canını yakana döner. Yoldaş bayılırsa komut sıradaki desteğe geçer. Birlikte kazanılan dövüşte her yaren deneyimin dörtte üçünü alır. Arenalar bire birdir; destekler girişte kristallerine döner.

### 6.4 Bitiş, yenilgi ve dinlenme

Canı biten yaren bayılır ve kristaline döner; sıradaki yaren çıkar. Bir tarafın o dövüşteki bütün yarenleri bayılınca dövüş biter.

Yenilince oyuncu bir yere gönderilmez, olduğu yerde kalır. Yabani yaren uzaklaşır; rakip eğitmenle daha sonra yeniden dövüşülebilir. Yenilginin bedeli dinlenmedir:

- Bayılan yaren bir süre dinlenmek zorundadır. Süre bitene kadar dövüşe çağrılamaz.
- Dinlenme gerçek zamanlı işler ve yaren ekranında geri sayım olarak görünür. Konak ocağının yanında daha hızlı ilerler.
- Dinlenen yaren binek olarak kullanılabilir. Böylece oyuncu bir adada ya da zirvede mahsur kalmaz.
- Bayılmamış ama yaralı yarenin canı dövüş dışında yavaşça dolar; ocakta ya da şifa eşyasıyla hızlı dolar.

Bu kural takımı geniş tutmayı ödüllendirir: tek bir güçlü yarene yaslanan oyuncu, o bayılınca beklemek zorunda kalır.

### 6.5 Söz dinleme

Yarenin komutu ne kadar iyi dinlediği bağına bağlıdır. Bağı düşük olan (yeni kazanılmış ya da eğitmenin seviyesine göre çok güçlü) yaren bazen komutu geç uygular, bazen de kendi seçtiği gücü atar. Bağ arttıkça bu kaybolur.

Bağ; birlikte dövüşmekle, yareni yoldaş olarak yanında yürütmekle ve sevdiği yiyeceği vermekle artar. Yaren ekranında kalp olarak görünür.

### 6.6 Eşyalar

Dövüş sırasında eşya kullanılmaz. Şifa gibi eşyalar yalnızca dövüş dışında işe yarar; dövüşün sonucunu yarenin gücü ve oyuncunun komutları belirler.

## 7. Yaren kazanma

### 7.1 Yuva Kristali

- Oyuncu yola **tek bir** Yuva Kristali ile çıkar.
- Kristal `Q` ile hedefteki yabanıl yarene atılır. Tutarsa yaren koleksiyona girer ve o kristal onun yuvası olur; yani kristal harcanır.
- Tutmazsa yaren kristalden çıkar, kristal oyuncunun eline geri döner. Kristal boşa gitmez; yeniden denenebilir.
- Yeni kristaller satın alınmaz, kazanılır: arenalarda ödül olarak, obalarda ev sahiplerinin armağanı olarak ve görevlerden.

Böylece ilk kristal ilk yareni kazandırır; daha fazlası için arenaya gitmek gerekir, arena da en az iki yaren ister. Oyunun ilk saati bu döngüyle açılır.

### 7.2 Yakalama

İlk sürümde bütün yabanıl yarenler aynı temel yolla kazanılır: oyuncu yoldaşını yarenin üstüne salar (`F`), dövüşte canını azaltır ve kristali atar.

- Yarenin canı ne kadar azsa kristalin tutma olasılığı o kadar yüksektir. Canı tam olan yaren neredeyse hiç tutulmaz.
- Yarenin seviyesi yoldaşınkinden yüksekse tutması zorlaşır.
- **Yırtıcı:** canı belirli bir eşiğin üstündeyken kristali her zaman kırıp çıkar. Önce o eşiğin altına indirilmelidir. Eğitmenin Yakalama becerisi yükseldikçe eşik kolaylaşır.
- Canı sıfıra inen yaren bayılır ve yakalanamaz; bir süre sonra yerine yenisi gelir. Yani zayıflatmak gerekir ama fazla vurmamak da.

### 7.3 Mizaca özgü yollar (sonraki aşama)

Temel yolun üstüne, her mizaç için dövüşsüz bir kazanma yolu eklenecek. Şartı yerine getirilen yaren, canı azaltılmadan da kristale girer:

- **Uysal:** bir iyilik ya da hediye (sevdiği yiyeceği bulmak, yuvasını onarmak).
- **Ürkek:** gizlice yaklaşmak, iz sürmek, doğru saati ve havayı beklemek.
- **İnatçı:** bilmece ya da sınav.
- **Dev:** kristal kullanılmaz. Çok aşamalı görev bitince yaren kendi isteğiyle katılır.

Tablet, taranan yarenin mizacını ve kazanma ipucunu gösterir (yeterli tablet kademesinde).

### 7.4 Koleksiyon ve takım

Kazanılan bütün yarenler koleksiyondadır. Koleksiyon ekranı (`C`) her yarenin adını, elementini, seviyesini, canını ve deneyimini gösterir; oyuncu buradan yoldaşını seçer. Yoldaş dışarıda, oyuncunun yanında yürür; ötekiler kristallerinde bekler.

Arena ve eğitmen dövüşlerine koleksiyondan seçilen yarenlerle girilir (bkz. 6.3). Arenalara giriş şartı koleksiyondaki yaren sayısına bakar.

## 8. İzci Tableti

`T` tuşuyla bakılan yaren taranır. Görülen bilgi, tablet kademesine bağlıdır:

| Kademe | Gösterdiği |
|---|---|
| 1 | Ad, element, seviye |
| 2 | Özellikler: Can, Saldırı, Savunma, Hız, Enerji |
| 3 | Güçleri ve her gücün sahadaki yarenine vereceği tahmini hasar |
| 4 | Zayıf olduğu elementler, mizaç ve kazanma ipucu |

`C` tuşu oyuncunun kendi yaren ekranını açar: özellikler, dört güç yuvası, her gücün hasarı, enerji bedeli ve bekleme süresi, ustalık çubukları, öğrenilmiş diğer güçler ve evrim şartları.

## 9. Eğitmenin becerileri

Eğitmen görevlerden, yeni yaren kazanmaktan, dövüşlerden ve keşiften deneyim kazanır. Her eğitmen seviyesinde bir beceri puanı gelir.

| Beceri | Etkisi |
|---|---|
| Komut | Komutların uygulanma gecikmesi azalır, kaçın komutu daha sık verilebilir |
| Yakalama | Kristal daha isabetli gider, yırtıcılar daha erken ikna olur |
| Bağ | Yarenlerle bağ daha hızlı kurulur, evrim şartı kolaylaşır |
| Takım | Taşınan yaren sayısı 3'ten 6'ya çıkar |
| Tablet | Tablet kademesini yükseltir |
| Binicilik | Sırasıyla yüzme, dalış ve uçuş bineklerini açar |

## 10. Dünya ve ilerleme

| Yer | Tema | Burada öğrenilen | Kapı |
|---|---|---|---|
| Usta Ocağı | Başlangıç odası ve köy | Hareket, tablet, ilk yaren | Yok |
| Çayırova | Çayırlar, taş ocağı, kuru dere | Kazanma yolları, ilk dövüşler, ilk yırtıcı | Yok |
| Sisli Koru ve Ayna Göl | Orman, sis, göl adaları | Gece yarenleri, yüzme bineği | Çayırova mührü |
| Yalçın Dağlar | Kar, buz mağarası, zirve | Uçuş bineği, dev yaren | Koru mührü, uçuş bineği |
| Doruk Arenası | Turnuva şehri | Turnuva | Üç mühür |

### Obalar ve evler

Haritanın çeşitli yerlerinde birkaç evden oluşan obalar vardır. Obalar dinlenme ve yön bulma yerleridir:

- Ev sahipleri oyuncuya çevredeki yarenler ve en yakın arena hakkında ipucu verir.
- Her obada bir kez alınabilen bir armağan bulunur (çoğunlukla bir Yuva Kristali ya da şifa yiyeceği).
- Obanın ocağında yarenlerin canı dolar ve dinlenme hızlanır.

### Arenalar

Arenalar, yaren dövüşlerinin yapıldığı çevrili alanlardır. Her arenanın bir bekçisi, bir giriş şartı, bir yaren kadrosu ve bir ödülü vardır.

- **Giriş şartı:** koleksiyonda belirli sayıda yaren olması. Şart tutmuyorsa bekçi kaç yaren daha gerektiğini söyler.
- **Dövüş:** arenanın yarenleriyle sırayla, bire bir dövüşülür. Oyuncu kendi yarenlerini sırayla çıkarır; bir tarafın bütün yarenleri bayılınca dövüş biter.
- **Ödül:** arenayı ilk kez yenen eşya kazanır: Yuva Kristalleri, şifa yiyecekleri, ileride güç taşları. Arena daha sonra yeniden yenilebilir; tekrar ödülü daha küçüktür.
- **Yenilgi:** bedeli dinlenmedir (bkz. 6.4); oyuncu hazır olunca yeniden dener.
- Her bölgenin en büyük arenasında bölge ustası bekler; onu yenen mührü alır.

| Arena | Yer | Giriş şartı | Kadro | İlk ödül |
|---|---|---|---|---|
| Çayır Arenası | Usta Ocağı'nın güneybatısı | 2 yaren | Seviye 3–4, iki yaren | 3 Yuva Kristali |
| Sırt Arenası | Doğu sırtları | 4 yaren | Seviye 6–7, üç yaren | 4 Yuva Kristali, şifa yiyecekleri |
| Çayırova Büyük Arenası | Bölgenin uzak ucu | 6 yaren | Bölge ustası, seviye 10–12, üç yaren | Çayırova mührü |

### Haritanın büyüklüğü

Çayırova'nın çekirdeği yaklaşık 210 metre çapındadır; obalar ve arenalar buradadır. Çevresindeki alçak sırt aşılınca **Dış Yaban**'a çıkılır: yaklaşık 570 metre çapında bir ada, kuzeyinde karlı yayla, güneydoğusunda koy, dört yanında deniz. Eğitmen dize kadar suya girer; deniz yarenleri açığa, uçanlar her yere gider. Dünyanın sınırı kıyıdan 65 metre kadar açıktadır.

Dış Yaban'ın yarenleri:

| Yaşam | Türler |
|---|---|
| Devler (karada) | Dağbaş (Kaya), Ulukök (Filiz), Karlan (Ayaz, yaylada), Gürbuz (Fırtına, yırtıcı sürü) |
| Deniz | Yunsu (Dalga, sürü), Kıtır (Kaya), Buzgan (Ayaz), Derinbey (Dalga, dev) |
| Gök | Çırpı (Fırtına, sürü), Korkanat (Kor, yırtıcı), Bulutay (Fırtına, dev) |

Devlerin mizacı ayrıdır: sakin dururlar, saldırılınca karşılık verirler, canları %30'un altına inmeden kristali kırarlar ve tutulmaları zordur. Deniz yarenleri yakalanınca karada da dövüşür. Uçanlar dövüşürken ve yoldaşken alçaktan uçar.

Sonradan eklenenler: gökte Ebrukanat (Filiz, dev) ve Ayazkuş (Ayaz, yırtıcı); açık denizde Adabağa (Kaya, dev) ve Suyılan (Dalga, yırtıcı).

**Alfa yarenler.** Bıdık (Kaya, kara), Kabarcık (Dalga, deniz) ve Kıvılca (Fırtına, gök) yarım metreden küçüktür; onları ele veren tek şey alınlarındaki ışıyan yıldızdır. Dövüşe girdikleri anda dövüş biçimlerine dönüşürler (Dağkoç, Kabaran, Gökgürler): model tümüyle değişir, boyları beş altı katına çıkar, saldırıları ve savunmaları yaklaşık 1,4 katına yükselir. Dövüş bitince küçük hallerine dönerler. Yakalanabilirler; oyuncunun alfası da dövüşte dönüşür.

**Seviye çeşitliliği.** Yaşam alanının seviye aralığı yalnızca çoğunluğu belirler: doğan yarenlerin yaklaşık %18'i yavrudur (2–4 seviye düşük), %20'si yaşlıdır (3–7 seviye yüksek).

**Tabletle tarama.** `T` tableti açar; kamera omuz üstüne kayar, ekranın ortasında bir imleç belirir. İmlecin altındaki yarenin (130 m'ye kadar) seviyesi, yoldaşla seviye farkı, elementi, güç puanı, özellikleri, güçleri, alfa olup olmadığı ve türün koleksiyonda bulunup bulunmadığı gösterilir.

**Uzak adalar.** Açık denizde dört ada daha vardır; dünya yaklaşık 1200 metre çapındadır ve arazi parça parça çizilir. Adalara salla, uçarak ya da yüzen bir binekle gidilir:

| Ada | Yarenler |
|---|---|
| Köz Adası (yanardağ) | Lavhan (Kor, dev), Közanka (Kor, dev, gök), Çıngı |
| Kırağı Adası (kar) | Kırmamut (Ayaz, dev), Pırtık (Ayaz, alfa: Ayazejder), Buzgan |
| Koru Adası (orman) | Dalgeyik (Filiz, binilen sürü), Ulukök, Ebrukanat |
| Boran Kayalıkları | Gökbal (Fırtına, dev, gök), Kıvılca, Tıkır |

Açık denizde Kılıçay (Dalga, binilen hızlı sürü) yüzer. Bir Dalgeyik sürüsü Çayırova'dadır; oyuncu binmeyi erkenden dener.

**Sal.** Oyuncu ağaç diplerinden altı kuru dal toplar ve deniz kıyısında salını yapar; bir ağaç iki dakikada yeniden dal verir. Kürekle ağır, yelkenle hızlı gidilir; yelkenin hızı rüzgârın yönüne bağlıdır. Ufak yarenler güvertede yolculuk eder, yüzenler ve uçanlar salı izler, sığmayan devler karaya çıkana dek kristalinde bekler. Açık denizde yalnızca yüzen ve uçan yarenler dövüşebilir. Yırtıcılar sala saldırmaz.

**Yarenlerin sesi.** Her yaren yalnızca kendi adını ve onun hecelerini söyler. Sesin inceliği ve hızı yarenin boyundan ve türünden gelir. Danışman konuşmaz, yalnızca yazar.

**Dövüş kamerası.** Kamera iki yareni birlikte kadraja alır: aralarındaki eksene yandan bakar, uzaklığını boylarına ve aralarındaki mesafeye göre kurar, devlerde alçalır. Ağaç, tepe ya da eğitmen araya girince başka yana geçer. Oyuncu fareyi oynatınca üç saniye karışmaz (`src/kurallar/kadraj.ts`).

**Gün ve hava.** Bir gün 16 dakikadır; yaklaşık onda yedisi gündüzdür. Gece görüş kapanmayacak kadar aydınlıktır. Rüzgâr esip diner; ağaçları, otları ve yelkeni aynı rüzgâr oynatır. Suyun dalgası sala, yüzen yarenlere ve görüntüye aynı kuraldan gelir. Yağmur ve sis henüz yok.

Obalar ve arenalar henüz Dış Yaban'a yayılmadı.

Rakip eğitmenler (9): yol boyunca tekrar tekrar karşılaşılan bir baş rakip, üç bölge ustası ve beş yol eğitmeni. Hepsinin kendi takımı ve tarzı vardır; çoğu turnuvada yeniden karşımıza çıkar.

### Doruk Turnuvası

- **Giriş şartı:** üç mühür, yeterli eğitmen seviyesi ve belirli seviyede en az üç yaren.
- **Düzen:** 16 eğitmen, tek maçlık eleme, dört tur.
- **Kural:** üçer yarenle, sahada bire bir dövüş. Turlar arasında bütün yarenler tamamen dinlenmiş sayılır; dinlenme süresi turnuvada işlemez.
- **Zorluk:** her turda rakibin seviyesi, element çeşitliliği ve yapay zekâsı artar. Finalde son şampiyon bekler.

## 11. Yaren kadrosu (taslak, 30 form)

| Evrim zinciri | Element | Mizaç | Yer | Kazanma yolu | Not |
|---|---|---|---|---|---|
| Korpul → Korzırh → Volzırh | Kor | Başlangıç | Usta Ocağı | Seçilir | Kor pullu; top olup yuvarlanır |
| Çarkıl → Çarkbent → Çağlabent | Dalga | Başlangıç | Usta Ocağı | Seçilir | Çark kuyruklu; imza gücü Su Çarkı |
| Tomur → Sürgüç → Ulukök | Filiz | Başlangıç | Usta Ocağı | Seçilir | Sırtında tomurcuk taşır |
| Pıtrak → Dikenek | Filiz | Uysal | Çayırova | En sevdiği yaban böğürtlenini bulup önüne bırak | İlk kazanılan yaren |
| Yelpir → Borakan | Fırtına | Ürkek | Çayırova tepeleri | Rüzgârı karşına alıp fark edilmeden yaklaş | Borakan uçuş bineğidir |
| Tıkır → Gümbür | Kaya | İnatçı | Taş ocağı | Kaya düzeni bilmecesini çöz, itiş düellosunda halkadan çıkar | |
| Çıngı → Alazkır | Kor | Yırtıcı | Kuru dere | Dövüşte zayıflat, sonra kristal at | İlk yırtıcı |
| Şıpır → Çisenek | Dalga | Uysal | Ayna Göl kıyısı | Bulanan pınarı temizle | |
| Yüzgen → Derinsırt | Dalga | Uysal | Ayna Göl | Ağa takılan yavrusunu kurtar | Derinsırt yüzme ve dalış bineğidir |
| Mantarık → Sisbaş | Filiz | Ürkek | Sisli Koru | Yalnız gece ve sisli havada çıkar; ışığını söndürüp bekle | |
| Çakar → Yıldırak | Fırtına | Yırtıcı | Koru derinleri | Pusudan saldırır; dövüşte zayıflat | |
| Kırçıl → Buzyele | Ayaz | Ürkek | Yalçın Dağlar | Karda izini sür, sığınağında ateş yakıp ısıt | |
| Sarkıt | Ayaz | İnatçı | Buz mağarası | Yankı bilmecesi: sarkıtlara doğru sırayla vur | Tek form |
| Yalçın | Kaya | Dev | Yalçın Dağlar | Üç eski taşı getir, dayanma sınavını geç, bağ kur | Kristale sığmaz |
| Karayel | Fırtına | Yırtıcı | Zirve | Havada kovalamaca, ardından dövüş | En güçlü uçuş bineği |

## 12. Kontroller

| Tuş | İş |
|---|---|
| `W` `A` `S` `D` | Eğitmeni yürüt |
| Fare | Kamera |
| `Shift` | Koş |
| `E` | Etkileşim (konuş, topla, incele) |
| `T` | Tabletle tara |
| `C` | Koleksiyon ve yaren ekranı |
| `Q` | Yuva Kristali at |
| `F` | Yoldaşı hedefteki yarenin üstüne sal ya da geri çağır |
| `R` | Bineğe bin, bineğinden in |
| `1`–`4`, `Boşluk`, `Z`, `Tab` | Dövüş komutları (bkz. 6.1); şu an `1` `2` `3` |
| `G` / `B` | Destek yaren çağır / destekleri geri al |
| `T` | Tabletle tara (eklendi) |
| `M` | Yarenlerin sesini aç, kapat (harita eklenince tuşu ayrıca belirlenecek) |
| `Esc` | Menü |

## 13. Teknik plan

- **Motor:** Babylon.js, TypeScript, Vite. Bilgisayar tarayıcısında çalışır; ileride indirilebilir sürüm olarak da paketlenebilir.
- **Çarpışma ve hareket:** kendi yalın sistemimiz. Zemin bir yükseklik ızgarasıdır, ağaç ve kaya gibi engeller yatay düzlemde dairelerdir; eğitmen ve yarenler aynı kurallarla yürür. Tam bir fizik motoru (Havok) ancak gerçekten gerekirse eklenecek. Bu yaklaşım üst üste binen katlara (köprü altı, çok katlı mağara) izin vermez; öyle bir yer tasarlanırsa yeniden ele alınır.
- **Arayüz:** HTML/CSS katmanı (tablet, yaren ekranı, menüler). Türkçe karakterler ve keskin yazı için en sağlam yol.
- **Çevre modelleri:** CC0 lisanslı hazır paketler. Şu an Kenney'nin Nature Kit ve Fantasy Town Kit paketleri kullanılıyor. Her paketin lisansı eklenirken tek tek doğrulanır ve `LISANSLAR.md` içinde listelenir. Modelleri oyunun kendi GLB okuyucusu yükler, renkleri oyunun paletine uyarlanır ve aynı modelin bütün kopyaları tek seferde çizilir.
- **Yarenler ve karakterler:** kodla üretilir. Her yaren, gövde parçalarını ve renklerini tarif eden bir veri kaydından oluşturulur: parçalar tek bir yumuşak gövdede kaynaştırılır, üstüne kürk, pul, tüy, kaya, kabuk ya da deri dokusu çizilir. Boylar metreyle, gerçek hayvanlara bakılarak verilir; uzaktaki yaren sade gövdesiyle çizilir; yürüme, sıçrama, kanat çırpma gibi hareketler de kodla verilir. İleride elle yapılmış modellerle değiştirilebilir.
- **Güç efektleri:** parçacık sistemleri ve basit shader'lar (su, kor, buz, şimşek).
- **Veri odaklı yapı:** yarenler, güçler, görevler, eğitmenler ve bölgeler veri dosyalarında tutulur. Yeni yaren eklemek kod yazmayı değil, veri eklemeyi gerektirir.
- **Kurallar ayrı katmanda:** hasar, deneyim, yakalama ve evrim hesapları görüntüden bağımsız yazılır ve otomatik testlerle (Vitest) doğrulanır.
- **Kayıt:** tarayıcıda üç kayıt yuvası, konak yerlerinde otomatik kayıt, kaydı dosyaya alma ve geri yükleme.
- **Başarım hedefi:** orta seviye bir dizüstünde 60 kare/saniye. Bölgeler ayrı ayrı yüklenir, bitki örtüsü kopyalanarak (instancing) çizilir.

Önerilen klasör yapısı:

```
src/
  cekirdek/    oyun döngüsü, girdi, kayıt
  kurallar/    hasar, deneyim, yakalama, evrim (saf mantık, testli)
  veri/        yarenler, güçler, görevler, eğitmenler, bölgeler
  dunya/       bölge yükleme, arazi, etkileşimler
  varliklar/   eğitmen, yaren üretici, yapay zekâ
  savas/       komutlar, güç davranışları, efektler
  arayuz/      tablet, yaren ekranı, menüler
public/
  modeller/    CC0 çevre modelleri
```

## 14. Yol haritası

Her aşama, oynanıp denenebilen bir sürümle biter.

| Aşama | İçerik | Bitti sayılır |
|---|---|---|
| A0 İskelet (tamamlandı) | Proje kurulumu, üçüncü şahıs eğitmen, kamera, deneme alanı | Eğitmen alanda yürüyüp koşuyor |
| A1 İlk yaren (tamamlandı) | Yaren üretici, Usta Ocağı, üç başlangıç yareni, seçim, yoldaş takibi | Seçilen yaren peşimizden geliyor |
| A2 Yabanıl yarenler (ilk sürümü tamamlandı) | Çayırova'nın dört türü, yaşam alanları, sürü ve tekil dolaşım, mizaca göre tepki | Çayırda sürüler geziyor, ürkekler kaçıyor |
| A3 İlk dövüş ve yakalama (ilk sürümü tamamlandı) | Hedef seçme, yoldaşı dövüşe salma, can, temel vuruş ve imza gücü, tek Yuva Kristali, koleksiyon | Yoldaşla zayıflatılan yaren yakalanıp koleksiyona giriyor |
| A4 Seviye (ilk sürümü tamamlandı) | Her yarene ayrı seviye ve deneyim, seviyeyle özellik artışı, yabanıl yarenlerin seviyeleri | Dövüşen yaren seviye atlıyor |
| A5 Evler ve arenalar (ilk sürümü tamamlandı) | Obalar, armağanlar, arena yapısı, giriş şartı, arena dövüşleri, eşya ödülleri | Yeterli yarenle arenaya girilip ödül kazanılıyor |
| A6 Savaş derinliği | Dört güç, enerji, kaçınma, duruş, rakip yapay zekâsı, element çarpanı, Su Çarkı ve benzeri efektler | Dövüş, komutların zamanlamasıyla kazanılıyor |
| A7 Kazanma yolları | Beş mizaç, üç görev tipi, yırtıcının kristali kırması | Dört farklı yolla yaren kazanılıyor |
| A8 Tablet ve yaren ekranı | Tarama, kademeler, güç yuvalarını değiştirme, ustalık | Bütün bilgiler ekranda doğru |
| A9 Gelişim | Kullanıma göre özellik, evrim, eğitmen becerileri, kayıt | Bir yaren evriliyor, kayıt geri yükleniyor |
| A10 Çayırova | Büyük harita, birinci bölgenin bütün içeriği: görevler, üç rakip, bölge ustası, mühür | Bölge baştan sona oynanıyor |
| A11 Koru ve Göl | İkinci bölge, yüzme ve dalış bineği, gece ve sis | İkinci mühür alınıyor |
| A12 Yalçın Dağlar | Üçüncü bölge, uçuş bineği, dev yaren | Üçüncü mühür alınıyor |
| A13 Turnuva | Doruk Arenası, 16'lı eleme, şampiyon | Oyun baştan sona bitiyor |
| A14 Cila | Ses, müzik, denge, ayarlar, yayın | Yayına hazır |

A1'de yapılanlar:

- Usta Ocağı: tek odalı ev, ocak, eşyalar ve üç minder. Oyuncu içerideyken çatı ve kameranın önündeki duvar kaybolur.
- Üç başlangıç yareni koddan kurulur: Korpul (Kor), Çarkıl (Dalga), Tomur (Filiz). Görünümleri `src/veri/gorunumler/` içinde veri olarak durur; yeni tür eklemek için model dosyası gerekmez.
- Tanışma: yarene yaklaşınca `E`, kartta `Enter` ile yoldaş seçilir, `Esc` ile vazgeçilir.
- Yoldaş takibi: yaren, eğitmenin geçtiği yolu izler (kapıdan geçer, engelin çevresinden dolanır), yanına gelince durur, çok geride kalırsa yanına ışınlanır.
- Element çarkı kuralı yazıldı ve sınandı; savaşta kullanılacak.

Hazır çevre modelleri (A1'den sonra eklendi):

- Kenney'nin iki CC0 paketinden 88 model dünyaya yerleştirildi: Nature Kit 2.1'den 64, Fantasy Town Kit 2.0'dan 24 (12'si evlerin ve arenaların yapı parçaları). Kodla üretilen ağaç, kaya ve çalıların yerini aldılar.
- Araziye serpilenler: 7 çam ve 8 yapraklı ağaç çeşidi, 10 kaya, 4 çalı, üç renkte çiçek öbekleri, otlar, ağaç diplerinde mantarlar, kütükler ve sığ suda nilüferler. Yerleri her açılışta aynıdır.
- Elle yerleştirilenler: avluda çeşme, banklar, fenerler, tabela ve el arabası; evin doğusunda çitle çevrili bostan; göl sırtında çadırlı kamp ve kıyıda kano; kuzeybatı yolunun sonunda eski taşlar; doğu yolunun sonunda gezgin tezgâhları. Bunlar ileride görev ve karakterlerin duracağı yerlerdir.
- Paketlerin nane yeşili ve somon tonları yerine her malzeme oyunun paletine boyanır.
- Oyun açılırken modeller indirilir; bu sırada açılış kartındaki düğme "Yükleniyor…" der.

A2–A5'te yapılanlar (ilk sürüm):

- **Yabanıl yarenler:** dört özgün tür koddan kurulur: Pıtrak (Filiz, uysal, sürü), Yelpir (Fırtına, ürkek, sürü), Tıkır (Kaya, inatçı, tekil), Çıngı (Kor, yırtıcı, tekil). On bir yaşam alanında doğarlar; sürüler bir öncünün peşinde dizilir, ürkekler koşan oyuncudan kaçar, yırtıcılar yaklaşana saldırır. Yakalanan ya da bayılan yarenin yerine bir süre sonra yenisi gelir.
- **Dövüş:** bakılan yaren hedef alınır; `F` yoldaşı dövüşe salar. İki yaren kendi başına yaklaşıp temel vuruş yapar; `1` ile imza gücü atılır (çark, top, diken, hilal biçimli efektler). Element üstünlüğü imza gücünde sayılır. Hasar sayıları yarenin üstünde uçuşur.
- **Yakalama:** oyun tek Yuva Kristali ile başlar. `Q` ile atılan kristal yareni içine çeker, sallanır; tutarsa yaren koleksiyona girer ve kristal harcanır, tutmazsa kristal geri döner. Olasılık yarenin kalan canına, seviyesine ve mizacına bağlıdır; yırtıcı, canı yüzde kırkın altına inmeden kristali yarar.
- **Seviye:** her yarenin seviyesi, deneyimi, canı ve dinlenmesi ayrıdır. Kazanmak, yakalamak ve yenilmek deneyim verir; seviye özellikleri artırır. Bayılan yaren 45 saniye dinlenir; oba ve ocak başında dinlenme hızlanır.
- **Evrim:** yedi türün her birinin üç kademesi vardır (`src/veri/evrimler.ts`). Yaren 8. ve 16. seviyede evrilir: adı değişir (Korpul → Közpul → Alazpul, Çarkıl → Çağıl → Girdabıl, Tomur → Sürgün → Ulutomur, Pıtrak → Pıtırgan → Dikenbaş, Yelpir → Yelkanat → Boranpir, Tıkır → Kayır → Yalçır, Çıngı → Yalımçı → Alazdiş), boyu türüne göre 1,3–1,5 ve 1,65–2,3 katına çıkar, can, saldırı ve savunması 1,25 ve 1,55 katına, imza gücünün hasarı 1,3 ve 1,7 katına çıkar; gücün adı "Güçlü" ve "Ulu" sıfatını alır, mermisi irileşir. Yüksek seviyeli yabanıl yarenler de evrilmiş kademeleriyle görünür. Büyüdükçe gövde oranları da değişir (`src/veri/kademeGorunumu.ts`); kademeye özgü yeni parçalar sonraki aşamadadır.
- **Dövüş hissi:** imza gücü atılmadan önce yaren 0,4 saniye güç toplar (çömelir, ışık tanecikleri gövdesine akar); güç yiyen yaren geri savrulur ve kısa süre sersemler, topladığı güç dağılır. Darbelerde ışık, kıvılcım, şok halkası ve toz çıkar; kamera sarsılır. Güçlü darbede zaman kısa süre, etkili darbede daha uzun, dövüşü bitiren darbede bir saniyeye yakın ağırlaşır; son darbede kamera bayılan yarene yaklaşır ve sinema şeritleri iner. Kristalin son sallanışı ve evrim anı da ağır çekimdedir (`src/cekirdek/zamanAkisi.ts`). Eğitmen komut verirken hedefi gösterir, kristali kolunu savurarak atar.
- **Ses:** bütün sesler Web Audio ile o anda üretilir, ses dosyası yoktur (`src/cekirdek/ses.ts`): vuruş, güç toplama, her güç biçimine ayrı atış sesi, etkiye göre değişen çarpma, bayılma, kristal, yakalama, seviye, evrim, arena zaferi. Ağır çekimde sesler de pesleşir. Müzik henüz yok.
- **Görüntü:** ışıyan yüzeylerde ışıma (bloom), kenar yumuşatma, karşıtlık ve köşe kararması; yarenlerde ve eğitmende kenar ışığı, gözlerde ışık; eğitmene yüz, kemer, kristal ve nakış ayrıntıları.
- **Koleksiyon:** `C` penceresinde bütün yarenler görünür; tıklayarak ya da numarayla yoldaş değişir, şifa meyvesi verilir. `Tab` sıradaki yareni çağırır; dövüş sürüyorsa o devam eder.
- **Obalar:** Söğütlü Oba (batı), Yamaç Obası (kuzeydoğu) ve Korucu Kulübesi (güney). Evler duvar ve çatı parçalarından kurulur; her obada köy ateşi, fenerler ve bir kez armağan veren, sonra öğüt veren bir ev sahibi vardır.
- **Arenalar:** Çayır Arenası (2 yaren şartı; Pıtrak Sv 3, Yelpir Sv 4; ödül 3 Yuva Kristali) ve Sırt Arenası (4 yaren şartı; Tıkır Sv 6, Yelpir Sv 6, Çıngı Sv 7; ödül 4 Yuva Kristali ve 2 şifa meyvesi). Bekçiyle konuşulup meydan okunur; arena yarenleriyle sırayla dövüşülür, yoldaş bayılırsa `Tab` ile sıradaki çıkarılır. Tekrar kazanışın ödülü küçüktür.
- **Görev satırı** oyuncuyu sıradaki arenaya yönlendirir: yaren yetmiyorsa kaç yaren gerektiğini, yetiyorsa arenanın yönünü ve uzaklığını gösterir.

Bu aşamalardan kalanlar:

- Dövüşte tek güç var; dört güç yuvası, enerji, kaçınma ve duruş A6'da gelecek. Rakip yarenler yalnızca yaklaşıp vurur ve gücünü hazır oldukça atar.
- Yakalamada tek yol var (zayıflat, kristal at); mizaca özgü yollar (besleme, oyun, sabır) A7'de gelecek.
- Kullanıma göre özellik gelişimi henüz yok. Evrim yalnızca seviyeyle olur; kademelerin gövde oranları değişir ama kendine özgü yeni parçaları ve güçleri yok.
- Harita büyütülmedi: obalar ve arenalar şimdiki 210 metrelik alana yerleştirildi. Büyük harita A10'da.
- İlerleme kaydedilmiyor; sayfa yenilenince oyun baştan başlar.
- Kare hızı gerçek bir tarayıcı penceresinde ölçülmedi; yalnızca uygulamanın kısıtlı önizleme bölmesinde denendi.

Daha önceki aşamalardan kalanlar:

- Binekteyken dövüşülmüyor; eğitmen önce iniyor (bkz. 4.5).
- Danışmanın kazanma tahmini kurallara dayalı bir hesaptır (benzetilen dövüşlerin yaklaşık %90'ında doğru tarafı bildi); oyuncunun güçleri iyi zamanlamasını tam hesaba katamaz.
- Dış Yaban'da ve dört uzak adada (Köz, Kırağı, Koru, Boran) oba, arena ve eğitmen yok; yalnızca yabanıl yarenler var.
- Destek yarenlere tek tek komut verilemiyor; güçlerini kendileri seçiyor.
- Usta Ocağı hâlâ kodla üretiliyor (çatısının ve duvarlarının kaybolması buna bağlı).
- Seçilmeyen iki yaren odada minderlerinde kalıyor. Onlara ne olacağı (usta mı bakacak, rakip eğitmenler mi alacak) hikâyeyle birlikte belirlenecek.
- Eğitmenle yoldaş birbirine çarpmıyor; eğitmen yoldaşın içinden geçebiliyor.
- Usta Ocağı'nda henüz usta yok; tanışmayı ve ilk görevi verecek karakter Çayırova aşamasında eklenecek.
- Yayın derlemesi tek parça ve büyük (yaklaşık 7,6 MB, sıkıştırılmış 1,7 MB), çünkü Babylon.js'in tamamı pakete giriyor. Yayından önce yalnızca kullanılan parçalar alınacak biçimde küçültülecek.

A0–A10 birlikte oyunun "dikey dilimi"dir: bütün sistemlerin tek bölgede çalıştığı sürüm. Kalan bölgeler bunun üzerine içerik eklemektir.

**En büyük risk kapsamdır.** 3D, gerçek zamanlı savaş ve 30 yaren birlikte büyük bir iştir. Bu yüzden önce dikey dilim bitirilecek, sistemler orada oturduktan sonra içerik çoğaltılacak.

## 15. Açık kararlar

Bunlar ilerleyen adımlarda soru-cevapla netleştirilecek:

1. **Sayılar.** Başlangıç özellikleri, kullanıma göre artış hızı, evrim eşikleri, dinlenme süresinin uzunluğu, turnuvaya giriş seviyesi. Bunlar ilk dövüşler (A3) oynanırken denenerek ayarlanacak.
2. **Eşyalar ve ekonomi.** Kristaller ve şifa yiyecekleri arenalardan ve obalardan kazanılıyor. Farklı kristal türleri, dükkân ve para olsun mu?
3. **İsimler.** Oyunun adı, yaren ve yer adları.
4. **Görsel stil.** Renk paleti, yarenlerin ne kadar sade ya da ayrıntılı olacağı.
5. **Hava.** Gece-gündüz ve rüzgâr bütün dünyada var. Yağmur, kar ve sis eklenecek mi; gecenin yarenlere etkisi olacak mı?
6. **Ses ve müzik.** Kaynağı (özgün ya da CC0) ve tarzı.
