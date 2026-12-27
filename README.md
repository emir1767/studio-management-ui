# Studio Management UI

İzmir Tınaztepe Üniversitesi BPR215 dersi için React + Vite ile hazırlanmış pilates stüdyosu yönetim paneli. Üyeler, salonlar, eğitmenler, ders türleri, ders programı, ders kayıtları, aidatlar ve raporlar; hepsi ekleme, listeleme, düzenleme ve silme ile.

## Yerelde çalıştırma

1. [Studio Management API](https://github.com/goncakoprulu/studio-management-api) projesini başlatın. Windows’ta Visual Studio’da `http` profilini seçin; terminalde proje klasöründen `dotnet run --launch-profile http` kullanabilirsiniz.
2. [Swagger’ı açın](http://localhost:5050/swagger/index.html). `GET /api/dashboard/getDashboardSummary` isteğinin JSON döndürdüğünü kontrol edin.
3. Node.js 22.12 veya üzeriyle bu deponun kökünde `npm ci`, ardından `npm run dev` çalıştırın. Paneli [localhost:5173](http://localhost:5173) adresinde açın.
4. API başka adreste çalışıyorsa `.env.example` dosyasını örnek alıp `.env.local` dosyasında `VITE_API_URL` değerini değiştirin ve Vite’ı yeniden başlatın. Bu adrese `/api` veya `/swagger` eklemeyin. Frontend adresi değişirse API’nin izinli CORS adreslerini de kontrol edin.

Üretim derlemesini kontrol etmek için: `npm run build`.

### Önceki sürümden geçiş

API ve UI depolarını birlikte güncelleyin. Çalışan API’yi durdurup güncel sürümü yeniden başlatın; ardından UI’ı yeniden çalıştırın. UI yalnızca işlem adı açıkça yazan adresleri kullanır. Örneğin üye listesi `GET /api/members/getMembers` isteğiyle gelir. Eski kısa adres için bir yedek istek gönderilmez.

Doğrulamak için Swagger’da `GET /api/members/getMembers` isteğini çalıştırın. Ardından tarayıcıda **Network → Fetch/XHR** açıkken **Üyeler** sayfasını açın. Aynı isteği seçip **Response** içindeki üyeleri ekrandaki listeyle karşılaştırın. Bu kontrolü API’nin yerel çalışma modunda yapın; herkese açık demo modu üye listesini göstermez.


## Dosya düzeni

- `src/pages/`: Sayfaların içerikleri ve ekran akışları.
- `src/layouts/DashboardLayout.jsx`: Menü, üst bar, sayfa içeriği ve footer için ortak yerleşim.
- `src/components/`: Sidebar, StatCard ve ScheduleTable gibi tekrar kullanılan parçalar.
- `src/services/`: İstek adresleri, HTTP yöntemleri ve gönderilecek veri; her konu kendi servisinde.
  - `dashboard.service.js` genel bakış özetini, `session.service.js` ders programını ve oturum işlemlerini yönetir.
  - `member.service.js` üyeler, ders kayıtları ve aidatları; `trainer.service.js` eğitmenleri ve ücretlerini yönetir.
  - `catalog.service.js` salonları ve ders türlerini, `report.service.js` aidat raporunu yönetir.
- `src/api.js`: Ortak API adresi, HTTP isteği ve hata işleme.
- `src/hooks/useResource.js`: Bir servis fonksiyonunu çalıştırır; yükleme, hata, iptal ve yenileme durumlarını yönetir.
- `src/studio-theme.css`: Renk, tipografi ve ortak görsel kimlik.
- `src/navy-theme.css`: Lacivert tema: koyu lacivert zemin, mavi geçişli kartlar, mavi düğmeler; başlık fotoğrafları ve Genel Bakış açılış görselinin (video + mavi saydam katman) yerleşimi. `main.jsx` içindeki import satırı kaldırılırsa `studio-theme.css` renkleri geri gelir.

Örneğin üye listesini takip etmek için `MembersPage.jsx` → `getMembers()` (`member.service.js`) → `request()` (`api.js`) yolunu izleyin. Tarayıcıda Geliştirici Araçları → Network → Fetch/XHR bölümünde üye listesi için `GET /api/members/getMembers`, tek üye için `GET /api/members/getMemberById/1`, yeni üye için `POST /api/members/createMember` görünür. Servis adı ile URL’deki işlem adı aynıdır. Yeni bir istek eklerken adresi sayfaya değil ilgili servise yazın. Servis sözleşmesini kontrol etmek için `npm test` çalıştırın.

## Kendi katkılarım

**Başlangıç reposu:** [goncakoprulu/studio-management-ui](https://github.com/goncakoprulu/studio-management-ui).
Arayüz kendi çalıştırdığım API'ye (`studio-management-api`, `developer` dalı) bağlanır.
API, veriyi Supabase PostgreSQL'de saklar; React veritabanına doğrudan bağlanmaz
ve veritabanı parolası bu depoda **yoktur**. Geliştirmeler `developer` dalındadır.

| | Ne | Nerede |
|---|---|---|
| Hazır | Sayfa/bileşen/servis ayrımı, `useResource`, `api.js`, üye ve oturum ekleme-düzenleme, eğitmen ücreti, aidat formu | Başlangıç reposu |
| Değişti | Lacivert tema: mavi geçişli kartlar, yumuşak gölgeler, geniş köşeler; Genel Bakış'ta döngüde oynayan reformer stüdyosu videosu (mavi saydam katman, yavaş kamera hareketi, ekrandan çıkınca durur) | `navy-theme.css`, `HeroMedia.jsx`, `main.jsx` |
| Değişti | Üye listesindeki **No** sütunu listedeki sırayı gösterir; üye silinince numaralar boşluk kalmadan kayar. Veritabanı kimliği (`id`) değişmez ve ekranda gösterilmez; aidat, ders kaydı, istekler ve `#dues/{id}` adresleri onu kullanır | `MembersPage.jsx` |
| Değişti | Bütün görünüm: her ekranın mavi tonu, başlıklarda gerçek pilates stüdyosu fotoğrafları, kartlar, telefon/tablet düzeni | `studio-theme.css`, `StudioPhoto.jsx`, `Feedback.jsx`, `HomePage.jsx` |
| Değişti | Genel Bakış: sıradaki ders, özet kartları, günün akışı, haftanın dersleri, aidat halkası | `HomePage.jsx`, `NextLesson.jsx`, `DueRing.jsx`, `WeekLoad.jsx` |
| Eklendi | Haftalık ders takvimi ve şu anki saat çizgisi; boş saate tıklayınca form o gün/saatle açılır | `WeekCalendar.jsx`, `SessionsPage.jsx` |
| Eklendi | **Silme** (onay penceresiyle): üye, salon, eğitmen, ders türü, oturum, tek ders kaydı, hatalı aidat | `ConfirmDialog.jsx` ve ilgili sayfalar |
| Eklendi | Salon, eğitmen ve ders türü **ekleme ve düzenleme** | `CatalogPage.jsx`, `catalog.service.js`, `trainer.service.js` |
| Eklendi | Her üye satırında ve silme penceresinde **Pasife al**; ödenmiş aidatı olan üyenin silinmesi engellenirse (409) nedeni pencerede gösterilir | `ConfirmDialog.jsx`, `MembersPage.jsx` |
| Eklendi | **Raporlar**: toplamlar API'de hesaplanır; aylık tablo ve haftalık tahsilat | `ReportsPage.jsx`, `report.service.js` |
| Eklendi | Aidatlar ve Ders Kayıtları için tüm üyelerin listesi; `#dues/1` gibi adreslerle üye numarası sayfalar arasında taşınır | `DuesOverview.jsx`, `LessonsOverview.jsx`, `MemberRecordsPage.jsx` |
| Eklendi | Yükleniyor (iskelet çubuklar), boş liste ve hata durumları her ekranda | `Feedback.jsx` |
| Eklendi | Testler: her servis isteğinin adresi, yöntemi ve gövdesi; 204 ve 409 yanıtları (50 test) | `tests/` |

### Bir işlemin yolu (örnek: üye silme)

1. `MembersPage.jsx`: **Sil**'e basılınca `ConfirmDialog` açılır; istek ancak onaydan sonra gider.
2. `member.service.js` → `deleteMember(id)`: `DELETE /api/members/deleteMember/{id}`.
3. `api.js` → `request()`: isteği gönderir. **204** ise başarılıdır; hata varsa API'nin mesajını `ApiError` olarak fırlatır.
4. Başarılıysa liste `members.reload()` ile API'den yeniden alınır; ödenmiş aidat varsa API **409** döner ve pencerede neden yazar.

Network'te görmek için: F12 → **Network → Fetch/XHR** → Üyeler'de bir üyeyi silin →
`deleteMember/14` satırı (Status **204**), ardından `getMembers` (yenilenen liste).

### Sayfalar arası parametre

Adres `#sayfa/numara` biçimindedir. `App.jsx` adresi `/` ile böler: `#dues/3` →
`MemberRecordsPage` `kind="dues"`, `memberId="3"` alır. Üyeler listesindeki
**Aidatlar** bağlantısı bu numarayı üyenin kendi kaydından (`member.id`) üretir.

## Görsel kaynakları

Fotoğraflar ve video ücretsiz lisanslıdır; projenin içinde (`public/`) durduğu için internet bağlantısı gerekmez.

| Dosya | Kaynak | Sanatçı |
|---|---|---|
| `public/media/studio-loop.mp4` | [Pexels](https://www.pexels.com/video/a-man-teaching-a-woman-how-to-use-a-pilates-reformer-6023188/) (Pexels License) | Kampus Production |
| `public/photos/studio.jpg` | [Unsplash](https://unsplash.com/photos/a-room-filled-with-lots-of-machines-and-a-plant-7UoAoaVVyRE) (Unsplash License) | Ahmet Kurt |
| `public/photos/reformer.jpg` | [Unsplash](https://unsplash.com/photos/woman-doing-pilates-on-a-reformer-machine-Zp4APUiwEsM) (Unsplash License) | Roxana Popovici |
| `public/photos/class.jpg` | [Unsplash](https://unsplash.com/photos/three-women-doing-bridge-pose-yoga-Mlnt5avLxaY) (Unsplash License) | Jan Suchánek |
| `public/photos/calm.jpg` | [Unsplash](https://unsplash.com/photos/modern-yoga-studio-with-large-windows-and-mats-oaJaBFVMUQ4) (Unsplash License) | eran design |
