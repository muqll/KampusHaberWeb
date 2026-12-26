const IcerikServisi = {
  yayindakiler() { return Depo.icerikler().filter(i => i.yayinda); },
  yayindakiGetir(id) {
    const i = Depo.icerikBul(id);
    if (!i.yayinda) throw new KayitBulunamadiException('Yayındaki içerik', id);
    return i;
  },
  ara({ kelime = '', fakulteId = 0, kategoriId = 0 }) {
    return this.yayindakiler().filter(i =>
      (!kelime.trim() || i.ara(kelime.trim())) &&
      (!fakulteId || i.fakulteId === fakulteId) &&
      (!kategoriId || i.kategoriId === kategoriId));
  },
  olustur(yazar, form) {
    const acil = form.tip === 'acil';
    if (!yazar.haberOlusturabilirMi() && !(acil && yazar.onaylayabilirMi()))
      throw new YetkisizIslemException(yazar.rol, 'içerik oluşturma');
    const veri = {
      ...form, id: Depo.veri.sonId + 1, yazarId: yazar.id, yayinda: false,
      tarih: TarihYardimcisi.bugun(),
      fakulteId: Number(form.fakulteId), kategoriId: Number(form.kategoriId),
      ...(acil && { oncelik: 5, sonTarih: TarihYardimcisi.bugun(7) })
    };
    new ICERIK_TIPLERI[veri.tip](veri); // doğrulama
    Depo.veri.icerikler.push(veri);
    Depo.veri.sonId = veri.id;
    Depo.kaydet();
  },
  yorumlar(icerikId) { return Depo.veri.yorumlar.filter(y => y.icerikId === icerikId); },
  yorumYap(k, icerikId, metin) {
    this.yayindakiGetir(icerikId);
    Depo.veri.yorumlar.push({ kullaniciId: k.id, icerikId, metin: bosKontrol(metin, 'Yorum') });
    Depo.kaydet();
  },
  begeniSayisi(id) { return Depo.veri.begeniler.filter(b => b.icerikId === id).length; },
  begen(k, id) { this.tekEkle('begeniler', k, id, 'aynı içeriği tekrar beğenme'); },
  kaydet(k, id) { this.tekEkle('kaydedilenler', k, id, 'aynı içeriği tekrar kaydetme'); },
  tekEkle(liste, k, icerikId, hata) {
    this.yayindakiGetir(icerikId);
    if (Depo.veri[liste].some(x => x.kullaniciId === k.id && x.icerikId === icerikId))
      throw new YetkisizIslemException(k.rol, hata);
    Depo.veri[liste].push({ kullaniciId: k.id, icerikId });
    Depo.kaydet();
  },
  kaydedilenler(k) {
    return this.yayindakiler().filter(i =>
      Depo.veri.kaydedilenler.some(x => x.kullaniciId === k.id && x.icerikId === i.id));
  }
};
