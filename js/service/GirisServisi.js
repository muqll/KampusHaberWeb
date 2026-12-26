const GirisServisi = {
  aktif: null,
  girisYap(eposta) {
    const k = KULLANICILAR.find(x => x.eposta === bosKontrol(eposta, 'E-posta').toLowerCase());
    if (!k) throw new KayitBulunamadiException('Kullanıcı', eposta);
    if (!k.aktif) throw new YetkisizIslemException(k.rol, 'pasif hesapla giriş');
    this.aktif = k;
    Depo.veri.girisler.push(`${TarihYardimcisi.simdiMetin()} - ${k.eposta}`);
    Depo.kaydet();
  },
  cikisYap() { this.aktif = null; },
  zorunlu() {
    if (!this.aktif) throw new KampusException('Bu işlem için giriş yapın.');
    return this.aktif;
  }
};
