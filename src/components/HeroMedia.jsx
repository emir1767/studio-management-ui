// Genel Bakış'ın sağındaki açılış görseli: reformer stüdyosunun sessiz, döngüde oynayan videosu.
// Video yüklenene kadar aynı stüdyonun fotoğrafı görünür; video hazır olunca yumuşakça belirir.
// Ekranda görünmediğinde video durur. "Hareketi azalt" ayarı açıksa video yerine yalnızca fotoğraf gösterilir.
// Dosyalar public/media ve public/photos klasöründedir (kaynakları README'de).
import { useEffect, useRef, useState } from 'react';
import useMediaQuery from '../hooks/useMediaQuery.js';

const base = import.meta.env.BASE_URL;

export default function HeroMedia() {
  const video = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const showVideo = !failed && !reduceMotion;

  // Performans: alan ekrandan çıkınca video durur, geri gelince devam eder.
  useEffect(() => {
    const element = video.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => {});
      else element.pause();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [showVideo]);

  return <figure className="hero-media" aria-hidden="true">
    <img className="hero-media-still" src={`${base}photos/studio.jpg`} alt="" decoding="async" fetchpriority="high"
      onError={(event) => { event.currentTarget.hidden = true; }} />
    {showVideo && <video
      ref={video}
      className={`hero-media-video ${ready ? 'is-ready' : ''}`}
      src={`${base}media/studio-loop.mp4`}
      muted
      loop
      autoPlay
      playsInline
      preload="auto"
      disablePictureInPicture
      onPlaying={() => setReady(true)}
      onError={() => setFailed(true)}
    />}
    <div className="hero-media-overlay" />
    <figcaption className="hero-media-caption">
      <span className="hero-media-tag">Reformer Stüdyosu</span>
      <strong>Doğal ışık, sakin ritim</strong>
      <span>Denge Pilates Stüdyosu</span>
    </figcaption>
  </figure>;
}
