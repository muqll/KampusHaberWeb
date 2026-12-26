// Java'daki Repository katmanının karşılığı: veriler tarayıcıda (localStorage) saklanır.
const KULLANICILAR = [
  new Ogrenci(1, 'Ali Yılmaz', 'ogrenci@topkapi.edu.tr'),
  new Akademisyen(2, 'Ayşe Demir', 'akademisyen@topkapi.edu.tr'),
  new KulupBaskani(3, 'Mehmet Kaya', 'kulup@topkapi.edu.tr'),
  new Editor(4, 'Zeynep Arslan', 'editor@topkapi.edu.tr'),
  new Admin(5, 'Sistem Yöneticisi', 'admin@topkapi.edu.tr')
];
const ANAHTAR = 'kampusHaber';
function ornekVeri() {
  const b = TarihYardimcisi.bugun();
  const o = (id, tip, baslik, metin, fakulteId, kategoriId, yazarId, yayinda, ek = {}) =>
    ({ id, tip, baslik, metin, fakulteId, kategoriId, yazarId, yayinda, tarih: b, ...ek });
  return {
    icerikler: [
      o(1, 'haber', 'Yapay Zekâ Laboratuvarı Açıldı', 'Mühendislik Fakültesi bünyesinde yeni yapay zekâ laboratuvarı hizmete girdi.', 1, 1, 2, true),
      o(2, 'etkinlik', 'Bahar Şenliği Konseri', 'Müzik Kulübü kampüs bahçesinde açık hava konseri düzenliyor.', 2, 2, 3, true,
        { etkinlikTarihi: TarihYardimcisi.bugun(14), konum: 'Kampüs Bahçesi' }),
      o(3, 'acil', 'Final Sınav Salonu Değişikliği', 'EFC203 final sınavı B-201 yerine A-105 salonunda yapılacaktır.', 1, 4, 4, true,
        { oncelik: 5, sonTarih: TarihYardimcisi.bugun(7) }),
      o(4, 'haber', 'Sağlık Taraması Günleri', 'Sağlık Bilimleri Fakültesi öğrencilere ücretsiz sağlık taraması yapacak.', 3, 2, 2, false)
    ],
    yorumlar: [], begeniler: [], kaydedilenler: [], bildirimler: [], girisler: [], sonId: 4
  };
}
const Depo = {
  veri: null,
  yukle() {
    try { this.veri = JSON.parse(localStorage.getItem(ANAHTAR)); } catch { this.veri = null; }
    this.veri ||= ornekVeri();
  },
  kaydet() {
    try { localStorage.setItem(ANAHTAR, JSON.stringify(this.veri)); } catch { /* depolama kapalı */ }
  },
  icerikler() { return this.veri.icerikler.map(v => new ICERIK_TIPLERI[v.tip](v)); },
  icerikBul(id) {
    const i = this.icerikler().find(x => x.id === id);
    if (!i) throw new KayitBulunamadiException('İçerik', id);
    return i;
  },
  kullanici(id) { return KULLANICILAR.find(k => k.id === id); }
};
