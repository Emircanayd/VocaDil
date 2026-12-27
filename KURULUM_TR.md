# VocaDil — temiz GitHub Pages kurulumu

## Repo adı ve dosya paketi

Önerilen GitHub repo adı: `vocadil` (tamamı küçük harf). Bu ZIP'in içeriğini bir klasörün içine yeniden koymadan, doğrudan depo köküne aktarın.

## İlk kurulum — bir defa yapılacak

1. GitHub'da **New repository** ile `vocadil` adında yeni bir repo oluşturun. Public seçin. README, .gitignore veya lisans dosyasını GitHub'ın otomatik eklemesini seçmeyin; bu ZIP'te zaten README vardır.
2. GitHub Desktop'tan yeni `vocadil` reposunu **Clone** edin.
3. Bu ZIP'in içindeki tüm dosya ve klasörleri clone edilen yerel `vocadil` klasörüne kopyalayın. `.github` gizli klasörünün de kopyalandığını kontrol edin.
4. GitHub Desktop'ta değişiklikleri gözden geçirin. Summary: `VocaDil v0.2 initial release` yazın. **Commit to main** ardından **Push origin** yapın.
5. GitHub web sitesinde repo → **Settings → Pages → Build and deployment → Source** alanından **GitHub Actions** seçin. **Deploy from a branch seçmeyin.**
6. **Actions** sekmesine gidin ve `VocaDil PWA Yayınla` workflow'unun çalışmasını kontrol edin. `deploy` işi yeşil tik aldıktan sonra Settings → Pages bölümündeki **Visit site** bağlantısını açın.

Workflow, Compass PWA'da çalıştığı doğrulanan aynı yayınlama yöntemini kullanır: `actions/checkout@v4` → `actions/configure-pages@v5` → `actions/upload-pages-artifact@v3` → `actions/deploy-pages@v4`. `enablement: true` parametresi özellikle kullanılmaz.

## iPhone 12 ve iPad'e ekleme

1. Yayınlanan HTTPS bağlantısını Safari ile açın.
2. İlk yüklemenin tamamlanmasını bekleyin.
3. Paylaş → Ana Ekrana Ekle → Ekle.
4. Ana ekrandaki VocaDil simgesinden açın. iPhone ve iPad ekran ölçülerine göre uyarlanabilir arayüz kullanılır.

## Güncellemeler — sonraki her sürümde

1. Bilgisayardaki `vocadil` repo klasöründe yalnızca güncellenen proje dosyalarını değiştirin. `.git` ve `.github/workflows/deploy-pwa.yml` klasörlerini silmeyin.
2. GitHub Desktop → Changes bölümünde değişiklikleri inceleyin.
3. Anlamlı bir Summary yazın (ör. `Improve list editor and PDF layout`).
4. **Commit to main → Push origin** yapın.
5. GitHub Actions otomatik başlar. `VocaDil PWA Yayınla` → `deploy` yeşil tik aldığında yeni sürüm Pages sitesine dağıtılmıştır.
6. iPhone/iPad'de uygulama önbellekten eski görünürse uygulamayı tamamen kapatıp yeniden açın; gerekirse Safari'de sayfayı yenileyin. Kullanıcı kelimeleri IndexedDB'de kalır; uygulama kodu güncellemesi kelime veritabanını silmez.

## Verileri koruma

Veriler cihazın Safari/ana ekran web uygulaması deposundaki IndexedDB'de tutulur. Düzenli olarak Profil → Yedekle ve Geri Yükle → Yedek Oluştur ile JSON yedeği alın. Uygulama sitesinin verilerini veya Safari geçmiş/site verilerini temizlemeyin; bu işlem kelimeleri silebilir.


## Eski kelime yedeği

İlk açılışta internet bağlantısı açık olmalıdır. Uygulama `data/vocadil-initial-backup.json` içindeki Android yedeğini bir defa yerel veritabanına aktarır: 33 liste, 3.242 kelime ve 229 çalışma kaydı. Mevcut cihaz verileri silinmez; aynı liste adı ve aynı kelime/karşılık zaten varsa kopya oluşturulmaz. İki eski arşiv listesi arşivli kalır. Aktarım bitince normal çevrimdışı kullanım mümkündür.
