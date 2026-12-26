// Giriş noktası: verileri yükler ve olayları bağlar (Java'daki main)
function calistir(islem) {
  try { islem(); }
  catch (e) {
    if (!(e instanceof KampusException)) console.error(e);
    Arayuz.mesaj(e.message, true);
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-is], button[data-sayfa]');
  if (!b) return;
  calistir(() => {
    if (b.dataset.sayfa) { Arayuz.sayfa = b.dataset.sayfa; return Arayuz.ciz(); }
    const id = Number(b.dataset.id), is = b.dataset.is;
    if (is === 'kapat') { document.body.append($('#mesaj')); return $('#pencere').close(); }
    if (is === 'detay') return Arayuz.detay(id);
    if (is === 'indir') return RaporServisi.indir();
    if (is === 'cikis') GirisServisi.cikisYap();
    else {
      const k = GirisServisi.zorunlu();
      if (is === 'begen') { IcerikServisi.begen(k, id); Arayuz.mesaj('İçerik beğenildi.'); }
      if (is === 'kaydet') { IcerikServisi.kaydet(k, id); Arayuz.mesaj('Kaydedildi.'); }
      if (is === 'onayla') { OnayServisi.onayla(k, id); Arayuz.mesaj('İçerik yayınlandı.'); }
      if (is === 'reddet') {
        const neden = prompt('Red gerekçesi:');
        if (neden === null) return;
        OnayServisi.reddet(k, id, neden); Arayuz.mesaj('İçerik reddedildi.');
      }
    }
    Arayuz.ciz();
  });
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  calistir(() => {
    if (f.id === 'girisForm') GirisServisi.girisYap(v.eposta);
    if (f.id === 'aramaForm') Arayuz.filtre = { kelime: v.kelime, fakulteId: +v.fakulteId, kategoriId: +v.kategoriId };
    if (f.id === 'yeniForm') {
      IcerikServisi.olustur(GirisServisi.zorunlu(), { ...v, kayitGerekli: !!v.kayitGerekli });
      Arayuz.mesaj('İçerik oluşturuldu. Editör onayından sonra yayınlanacak.');
      f.reset();
    }
    if (f.id === 'yorumForm') {
      IcerikServisi.yorumYap(GirisServisi.zorunlu(), +f.dataset.id, v.metin);
      Arayuz.detay(+f.dataset.id);
    }
    Arayuz.ciz();
  });
});
document.addEventListener('change', e => {
  if (e.target.name !== 'tip') return;
  const alan = $('#etkinlikAlani');
  alan.hidden = alan.disabled = e.target.value !== 'etkinlik';
});
Depo.yukle();
Arayuz.ciz();
