// Aidat durumlarını adlandırır ve durumlara göre kişi sayısı ile toplam tutarı hesaplar.
export const statuses = [
  { id: 'paid', label: 'Ödendi' },
  { id: 'unpaid', label: 'Ödenmedi' },
  { id: 'unrecorded', label: 'Kaydedilmedi' },
];
export const dueStatus = (due) => (!due.isRecorded ? 'unrecorded' : due.isPaid ? 'paid' : 'unpaid');
export const statusLabel = (id) => statuses.find((status) => status.id === id).label;

// Kaydı olmayan ayın tutarı yalnızca öneridir; bu yüzden toplamı ekranda gösterilmez.
export function summarizeDues(rows) {
  const summary = Object.fromEntries(statuses.map(({ id }) => [id, { count: 0, total: 0 }]));
  for (const { due } of rows) {
    const group = summary[dueStatus(due)];
    group.count += 1;
    // Kuruşları tam sayı olarak toplamak 0,1 + 0,2 gibi yuvarlama hatalarını önler.
    group.total = Math.round((group.total + due.amount) * 100) / 100;
  }
  return summary;
}
