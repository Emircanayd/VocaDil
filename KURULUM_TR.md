# VocaDil v1.7 — PWA güncelleme paketi

Bu paket yalnızca VocaDil PWA uygulama simgesini v1.7 tasarımına geçirir. Android projesi/APK bu paketin kapsamında değildir.

## Güncelleme

1. Mevcut uygulamadaki **Profil → Yedekle ve Geri Yükle → Yedek Oluştur** bölümünden isteğe bağlı olarak JSON yedeği alın.
2. ZIP içeriğini mevcut `VocaDil` repository klasörünün köküne çıkarın/kopyalayın.
3. Yerel repository içindeki `.git` klasörünü silmeyin veya değiştirmeyin.
4. GitHub Desktop → **Changes** bölümünde değişiklikleri kontrol edin. Değişiklikler simge dosyaları, sürüm etiketleri, Service Worker önbellek anahtarı ve sürüm notlarıyla sınırlı olmalıdır.
5. Commit ve **Push origin** işlemlerinden sonra GitHub Actions yayınlamasının başarılı olduğunu doğrulayın.

## v1.7 değişiklikleri

- Yeni mor arka planlı ve dış çerçevesiz kitap simgesi; `icons/icon-192.png`, `icons/icon-512.png` ve `icons/apple-touch-icon.png`.
- Açılış ekranı ve Uygulama Hakkında sürüm etiketi `v1.7`.
- Service Worker önbellek anahtarı `vocadil-shell-v1.7-app-icon` olarak yenilendi; yeni simgenin eski önbellekte kalması önlenir.

## Korunanlar

- Uygulama işlevleri, HTML/CSS görünümü (sürüm etiketi hariç), kelime listeleri ve çalışma mantığı değiştirilmedi.
- IndexedDB adı/sürümü, mevcut kullanıcı verileri, başlangıç yedeği ve veri şeması değiştirilmedi.
- `manifest.webmanifest` içindeki simge yolları aynı bırakıldı; yalnızca bu yolların işaret ettiği PNG dosyaları yenilendi.
- GitHub Pages workflow'u ve yayınlama yöntemi değiştirilmedi.
