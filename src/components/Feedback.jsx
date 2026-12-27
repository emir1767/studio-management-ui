// Yükleme, hata, boş liste ve veri hazır durumlarını ekranda ayırır.
import PilatesArt, { sceneFor } from './PilatesArt.jsx';

export function ErrorMessage({ error, retry }) {
  if (!error) return null;
  return <div className="feedback error" role="alert"><strong>{error.status === 400 ? 'Form bilgilerini kontrol edin' : error.status ? `İstek tamamlanamadı (${error.status})` : 'Bağlantı sorunu'}</strong><p>{error.message}</p>{error.details?.length > 0 && <ul>{error.details.map((text, i) => <li key={i}>{text}</li>)}</ul>}{retry && <button className="button secondary" onClick={retry}>Tekrar dene</button>}</div>;
}
// empty={null} verilirse boş liste de children içine gönderilir.
export function Resource({ resource, children, empty = 'Henüz kayıt bulunmuyor.' }) {
  if (resource.loading) return <div className="feedback loading" role="status"><span className="sr-only">Veriler yükleniyor…</span><span className="skeleton" /><span className="skeleton" /><span className="skeleton" /></div>;
  if (resource.error) return <ErrorMessage error={resource.error} retry={resource.reload} />;
  if (empty !== null && Array.isArray(resource.data) && resource.data.length === 0) return <div className="feedback empty" role="status"><strong>Kayıt bulunamadı</strong><p>{empty}</p></div>;
  return resource.data !== null ? children(resource.data) : null;
}
export function PageHeading({ title, description, children }) {
  return <div className="page-heading"><h1>{title}</h1><p className="muted">{description}</p><div className="heading-actions">{children}</div><PilatesArt scene={sceneFor(window.location.hash.slice(1).split('/')[0])} /></div>;
}
