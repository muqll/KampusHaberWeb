const OnayServisi = {
  bekleyenler() { return Depo.icerikler().filter(i => !i.yayinda); },
  bekleyenGetir(k, id) {
    if (!k.onaylayabilirMi()) throw new YetkisizIslemException(k.rol, 'içerik onaylama');
    const v = Depo.veri.icerikler.find(x => x.id === id && !x.yayinda);
    if (!v) throw new KayitBulunamadiException('Onay bekleyen içerik', id);
    return v;
  },
  onayla(k, id) {
    const v = this.bekleyenGetir(k, id);
    v.yayinda = true;
    this.bildir(v, `'${v.baslik}' yayınlandı.`);
  },
  reddet(k, id, gerekce) {
    const v = this.bekleyenGetir(k, id);
    this.bildir(v, `'${v.baslik}' reddedildi: ${bosKontrol(gerekce, 'Red gerekçesi')}`);
    Depo.veri.icerikler = Depo.veri.icerikler.filter(x => x !== v);
    Depo.kaydet();
  },
  // Uygulama içi bildirim (tarayıcıdan gerçek e-posta gönderilemez)
  bildir(v, mesaj) {
    Depo.veri.bildirimler.push({ kullaniciId: v.yazarId, mesaj, tarih: TarihYardimcisi.simdiMetin() });
    Depo.kaydet();
  }
};
