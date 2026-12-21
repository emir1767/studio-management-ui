# Studio Management UI

İzmir Tınaztepe Üniversitesi BPR215 dersinde kullanılan React + Vite stüdyo yönetim paneli. Genel Bakış, Ders Programı, Üyeler ve üye işlemleri, Salonlar, Eğitmenler ve Ders Türleri ekranlarını içerir.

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
  - `catalog.service.js` salonları ve ders türlerini listeler.
- `src/api.js`: Ortak API adresi, HTTP isteği ve hata işleme.
- `src/hooks/useResource.js`: Bir servis fonksiyonunu çalıştırır; yükleme, hata, iptal ve yenileme durumlarını yönetir.
- `src/studio-theme.css`: Renk, tipografi ve ortak görsel kimlik.

Örneğin üye listesini takip etmek için `MembersPage.jsx` → `getMembers()` (`member.service.js`) → `request()` (`api.js`) yolunu izleyin. Tarayıcıda Geliştirici Araçları → Network → Fetch/XHR bölümünde üye listesi için `GET /api/members/getMembers`, tek üye için `GET /api/members/getMemberById/1`, yeni üye için `POST /api/members/createMember` görünür. Servis adı ile URL’deki işlem adı aynıdır. Yeni bir istek eklerken adresi sayfaya değil ilgili servise yazın. Servis sözleşmesini kontrol etmek için `npm test` çalıştırın.

## Bu sürümdeki geliştirmeler

- **Görünüm:** Her ekranın kendi rengi ve `Pose.jsx` içinde çizilmiş bir pilates figürü vardır; menü simgesi, başlık ve özet kartı aynı rengi kullanır.
- **Genel Bakış:** Sıradaki ders ve kalan süre en üstte durur; altında özet kartları, günün akışı, haftanın dersleri ve aidat halkası yer alır. Salon filtresi yeni istek göndermez.
- **Ders Programı:** Haftalık takvim (`WeekCalendar.jsx`) ve liste görünümü. Boş bir saate tıklamak formu o gün ve saatle açar.
- **Üyeler:** Sonuç sayısı, aramayı temizleme ve satır içinde düzenleme. Arama, ad veya tam üye numarasıyla çalışır.
- **Aidatlar ve Ders Kayıtları:** Bütün üyeler tek listede görünür. `#dues/1` gibi adresler tek üyeyi açar.
- **Raporlar:** Son 1, 3 veya 6 ayda tahsil edilen ve bekleyen aidat ile tutarı oluşturan satırlar. API ödeme gününü tutmadığı için toplamlar aidat ayına göredir.
- **Salonlar, Eğitmenler, Ders Türleri:** Bu haftaki ders sayısı ve sıradaki ders.
- **Dar ekran:** 760 pikselin altında tablolar yana kaymak yerine satır satır okunur.

Aidat, rapor, ders kaydı ve eğitmen listeleri her kişi için ayrı istek gönderir, çünkü API’de toplu adres yoktur.
