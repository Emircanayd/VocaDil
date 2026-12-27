# VocaDil — iPhone ve iPad PWA

VocaDil, kişisel İngilizce kelime listelerini kaydetmek, tekrar etmek ve ilerlemeyi takip etmek için hazırlanmış çevrimdışı odaklı bir web uygulamasıdır. iPhone ve iPad'de Safari üzerinden açılıp Ana Ekran'a eklenebilir.

## Kullanılan yayınlama yöntemi

Bu proje, Compass PWA'da başarıyla kullanılan GitHub Actions + GitHub Pages akışını kullanır. `.github/workflows/deploy-pwa.yml` dosyası `main` dalına her push yapıldığında çalışır; `configure-pages`, `upload-pages-artifact` ve `deploy-pages` adımlarıyla kök dizindeki web uygulamasını yayınlar.

GitHub deposunda **Settings → Pages → Build and deployment → Source → GitHub Actions** seçilmelidir. **Deploy from a branch** seçilmemelidir.

## Temel özellikler

- Birden fazla kelime listesi, her liste için değiştirilebilir simge ve renk.
- Kelime ekleme, düzenleme, arama, filtreleme ve liste yönetimi.
- Kelime kartları: “Tekrar Et” seçilen kelime birkaç kart sonra yeniden gösterilir; arka arkaya üç başarısız tekrar sonrasında zor olarak işaretlenir.
- Dört seçenekli çoktan seçmeli quiz.
- Öğrenme istatistikleri, günlük seri ve çalışma takvimi.
- Liste paylaşımı, PDF yazdırma/PDF'ye kaydetme, CSV dışa aktarma, kelimeleri başka listeye taşıma, arşivleme ve istatistikleri sıfırlama.
- JSON yedekleme ve geri yükleme.
- Service Worker ile çevrimdışı uygulama kabuğu.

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
