// Başlıklardaki pilates stüdyosu fotoğrafı. Dosyalar public/photos klasöründedir (kaynakları README'de).
// Süs amaçlı olduğu için alt metni boştur; dosya bulunamazsa fotoğraf alanı gizlenir.

// Hangi ekranda hangi fotoğrafın görüneceği.
const photoOfPage = {
  home: 'studio',
  sessions: 'reformer', rooms: 'reformer', lessons: 'reformer',
  members: 'class', registrations: 'class', trainers: 'class',
  dues: 'calm', reports: 'calm',
};

export default function StudioPhoto({ page }) {
  const name = photoOfPage[page] || 'studio';
  return <img
    className="studio-photo"
    src={`${import.meta.env.BASE_URL}photos/${name}.jpg`}
    alt=""
    decoding="async"
    onError={(event) => { event.currentTarget.hidden = true; }}
  />;
}
