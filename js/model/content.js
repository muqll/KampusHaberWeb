const FAKULTELER = [
  { id: 1, ad: 'Mühendislik Fakültesi', kod: 'MF' },
  { id: 2, ad: 'İktisadi ve İdari Bilimler Fakültesi', kod: 'IIBF' },
  { id: 3, ad: 'Sağlık Bilimleri Fakültesi', kod: 'SBF' }
];
const KATEGORILER = ['Akademik', 'Sosyal', 'Spor', 'Sınav'].map((ad, i) => ({ id: i + 1, ad }));

class Icerik {
  constructor(v) {
    Object.assign(this, v);
    this.baslik = bosKontrol(v.baslik, 'Başlık');
    this.metin = bosKontrol(v.metin, 'İçerik metni');
  }
  get fakulte() { return FAKULTELER.find(f => f.id === this.fakulteId); }
  get kategori() { return KATEGORILER.find(k => k.id === this.kategoriId); }
  ara(q) { return kucuk(`${this.baslik} ${this.metin} ${this.kategori.ad}`).includes(kucuk(q)); }
  ek() { return ''; }
}
class KampusHaberi extends Icerik { get tipAdi() { return 'Kampüs Haberi'; } }
class EtkinlikDuyurusu extends Icerik {
  constructor(v) {
    super(v);
    bosKontrol(v.etkinlikTarihi, 'Etkinlik tarihi');
    this.konum = bosKontrol(v.konum, 'Etkinlik konumu');
  }
  get tipAdi() { return 'Etkinlik Duyurusu'; }
  ek() {
    return `Etkinlik: ${TarihYardimcisi.goster(this.etkinlikTarihi)}, ${this.konum}. ${this.kayitGerekli ? 'Kayıt gerekli.' : 'Kayıt gerekmiyor.'}`;
  }
}
class AcilDuyuru extends Icerik {
  get tipAdi() { return 'Acil Duyuru'; }
  ek() {
    const gecti = TarihYardimcisi.bugun() > this.sonTarih;
    return `Öncelik ${this.oncelik}/5. Geçerlilik sonu: ${TarihYardimcisi.goster(this.sonTarih)}${gecti ? ' (süresi doldu)' : ''}`;
  }
}
const ICERIK_TIPLERI = { haber: KampusHaberi, etkinlik: EtkinlikDuyurusu, acil: AcilDuyuru };
