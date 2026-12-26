const TarihYardimcisi = {
  bugun(ek = 0) {
    const d = new Date(); d.setDate(d.getDate() + ek);
    return d.toLocaleDateString('sv-SE'); // yyyy-aa-gg
  },
  goster: t => t.split('-').reverse().join('.'),
  simdiMetin: () => new Date().toLocaleString('tr-TR')
};
function bosKontrol(deger, alan) {
  if (!deger || !String(deger).trim()) throw new BosAlanException(alan);
  return String(deger).trim();
}
// Kullanıcı metnini HTML'e güvenli şekilde ekler
const kacis = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const kucuk = s => s.toLocaleLowerCase('tr');
