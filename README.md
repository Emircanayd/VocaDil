# VocaDil v0.3.1 — iPhone ve iPad PWA

VocaDil, kişisel İngilizce kelime listelerini kaydetmek, tekrar etmek ve ilerlemeyi takip etmek için hazırlanmış çevrimdışı odaklı bir web uygulamasıdır. iPhone ve iPad'de Safari üzerinden açılıp Ana Ekran'a eklenebilir.

## Kullanılan yayınlama yöntemi

Bu proje, Compass PWA'da başarıyla kullanılan GitHub Actions + GitHub Pages akışını kullanır. `.github/workflows/deploy-pwa.yml` dosyası `main` dalına her push yapıldığında çalışır; `configure-pages`, `upload-pages-artifact` ve `deploy-pages` adımlarıyla kök dizindeki web uygulamasını yayınlar.

GitHub deposunda **Settings → Pages → Build and deployment → Source → GitHub Actions** seçilmelidir. **Deploy from a branch** seçilmemelidir.

## Temel özellikler

- Birden fazla kelime listesi, her liste için değiştirilebilir simge ve renk.
- Kelime ekleme, düzenleme, arama, filtreleme ve liste yönetimi.
- Kelime kartları: “Tekrar Et” seçilen kelime birkaç kart sonra yeniden gösterilir; tekrar durumunu bildiren üst üste toast mesajları gösterilmez. Arka arkaya üç başarısız tekrar sonrasında kelime zor olarak işaretlenir.
- Dört seçenekli çoktan seçmeli quiz.
- Öğrenme istatistikleri, günlük seri ve çalışma takvimi.
- Liste paylaşımı, PDF yazdırma/PDF'ye kaydetme, CSV dışa aktarma, kelimeleri başka listeye taşıma, arşivleme ve istatistikleri sıfırlama.
- JSON yedekleme ve geri yükleme.
- Service Worker ile çevrimdışı uygulama kabuğu.

## v0.3 arayüz güncellemeleri

- Alıştırmayı bitirme onayı tarayıcı uyarısı yerine uygulama içi alt panel olarak gösterilir.
- Tekrar kartı bildirimleri kaldırılmıştır; kart akışı kesintisiz kalır.
- Açılış ekranında halka çizgileri yerine yavaş hareket eden, düşük yoğunluklu LED ışık alanları kullanılır.
- Aktif liste adı artık dar ekranlarda üç nokta ile kesilmez; gerektiğinde iki satıra sarılır.
- Liste ayarları için standart dişli simgesi ve daha yumuşak etkileşim animasyonları kullanılır.

## Yerel veriler ve eski VocaDil öncesi sürümden geçiş

Kelime kayıtları IndexedDB'de saklanır. Eski Kelime Defterim PWA ile aynı IndexedDB veritabanı adı korunmuştur; GitHub Pages kullanıcı alanı aynı kaldığında, yeni repo yolu altında aynı tarayıcı verileri kullanılabilir. Yine de repo/URL değişimi öncesinde uygulama içinden JSON yedeği alınması önerilir. Tarayıcı site verilerini temizlemek kelimeleri silebilir.

## iPhone / iPad kurulumu

1. VocaDil GitHub deposunda Settings → Pages → Source bölümünde **GitHub Actions** seçin.
2. Actions sekmesinde **VocaDil PWA Yayınla** çalışmasının `deploy` adımının yeşil tik almasını bekleyin.
3. Pages ayarlarında gösterilen site bağlantısını iPhone veya iPad'de Safari ile açın.
4. Paylaş → Ana Ekrana Ekle → Ekle.
5. İlk açılışı internet bağlantısı açıkken tamamlayın. Service Worker dosyaları önbelleğe alındıktan sonra uygulamanın temel bölümleri çevrimdışı açılır.


## Eski kelime listelerinin aktarılması

`data/vocadil-initial-backup.json` dosyası kullanıcının Android uygulamasından alınmış başlangıç yedeğidir. İlk çevrimiçi açılışta VocaDil bu yedekteki 33 listeyi, 3.242 kelimeyi ve 229 çalışma kaydını IndexedDB'ye bir defaya mahsus aktarır. İki arşivlenmiş liste arşivli kalır; diğer listeler kullanılabilir durumdadır. En son aktif liste olarak Reading Passages 16 seçilir.

Aktarım mevcut yerel kayıtları silmez. Aynı isimde bir liste varsa o listeye eksik kelimeleri ekler; aynı kelime ve karşılık zaten mevcutsa yinelenen kayıt eklemez. Başlangıç aktarımı bir kez tamamlandığında tekrar çalışmaz.


## v0.3 son görsel iyileştirmeleri

- Liste simgesi seçenekleri 24 farklı çizgi simgesine çıkarıldı; eski emoji/legacy simgeler modern SVG karşılıklarına dönüştürülür.
- Kelime kayıtlarına özel simge seçimi eklendi; eski kelimeler varsayılan yer imi simgesiyle görünür.
- Liste ve kelime renk paletleri genişletildi. Android yedeğinin eski renk indeksleri aynı kalacak şekilde ilk dokuz renk korundu.
- Defter, alıştırma, istatistik ve profil sayfaları arasında yönlü, yumuşak geçiş animasyonları; alt menü ve liste panellerine hafif giriş hareketleri eklendi.
- Liste işlem panelindeki simge kutusu kare, sabit ölçülü ve daha dengeli hale getirildi.


## v0.3.1 — yumuşak geçişler ve sinematik ışık

- Ana sekme geçişleri artık yalnızca opacity cross-fade kullanır; yatay kayma, blur filtresi ve zorunlu layout reflow kaldırıldı.
- Alt gezinme seçimi dikey konum değiştirmez; durum geçişleri daha sakin ve sabittir.
- Uygulama arka planında düşük yoğunluklu, yavaş akan mavi/teal ışık alanları bulunur.
- Açılış ekranındaki ışık katmanları daha görünür, geniş ve sinematik aurora/LED akışları olarak yeniden düzenlendi.
- Animasyonlar yalnızca transform ve opacity ile çalışır; geniş blur filtreleri kullanılmaz.
- Açılışın minimum görünme süresi 1,55 saniyeye çıkarıldı ki ışık hareketi fark edilebilsin.
