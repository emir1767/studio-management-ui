// Her ders türüne sabit bir renk sınıfı verir; renkler studio-theme.css içindedir.
const known = { Reformer: 'lesson-blue', 'Mat Pilates': 'lesson-green', Yoga: 'lesson-violet' };
const tones = ['lesson-amber', 'lesson-blue', 'lesson-green', 'lesson-violet'];

export function lessonTone(name) {
  if (known[name]) return known[name];
  return toneOf(name);
}

// Rengi addan hesaplar; aynı ad hep aynı rengi alır. Üye baş harflerinde de kullanılır.
export function toneOf(name) {
  const sum = [...name].reduce((total, letter) => total + letter.codePointAt(0), 0);
  return tones[sum % tones.length];
}

// Az kayıtlı listelerde yan yana kartlar aynı renge düşmesin diye rengi numaradan seçer.
export const toneById = (id) => tones[id % tones.length];
