// Java'daki KonsolMenu'nün web karşılığı
const $ = s => document.querySelector(s);
const secenekler = liste => liste.map(x => `<option value="${x.id}">${x.ad}</option>`).join('');
const Arayuz = {
  sayfa: 'akis',
  filtre: {},
  ciz() {
    const k = GirisServisi.aktif;
    $('#oturum').innerHTML = k
      ? `${kacis(k.adSoyad)} (${k.rol}) <button data-is="cikis">Çıkış yap</button>`
      : `<form id="girisForm" class="satir"><input name="eposta" type="email" list="hesaplar" placeholder="E-posta" aria-label="E-posta" required><datalist id="hesaplar">${KULLANICILAR.map(u => `<option value="${u.eposta}">${u.rol}</option>`).join('')}</datalist><button>Giriş yap</button></form>`;
    const menu = [['akis', 'Yayındakiler']];
    if (k) {
      if (k.haberOlusturabilirMi() || k.onaylayabilirMi()) menu.push(['yeni', 'Yeni içerik']);
      menu.push(['kayitli', 'Kaydettiklerim'], ['bildirim', 'Bildirimler']);
      if (k.onaylayabilirMi()) menu.push(['onay', `Onay bekleyenler (${OnayServisi.bekleyenler().length})`]);
      menu.push(['rapor', 'Rapor']);
    }
    if (!menu.some(m => m[0] === this.sayfa)) this.sayfa = 'akis';
    $('#menu').innerHTML = menu.map(([id, ad]) =>
      `<button data-sayfa="${id}" class="${id === this.sayfa ? 'secili' : ''}">${ad}</button>`).join('');
    this[this.sayfa]($('#icerik'));
  },
  kart(i, onay = false) {
    return `<article class="${i.tip}"><h3>${kacis(i.baslik)}</h3>
      <div class="bilgi">${i.tipAdi} | ${i.kategori.ad} | ${i.fakulte.ad} | ${TarihYardimcisi.goster(i.tarih)} | Yazar: ${Depo.kullanici(i.yazarId).adSoyad} | ${IcerikServisi.begeniSayisi(i.id)} beğeni</div>
      <p>${kacis(i.metin)}</p><div class="bilgi">${kacis(i.ek())}</div>
      <div class="satir">${onay
        ? `<button data-is="onayla" data-id="${i.id}">Onayla ve yayınla</button><button class="ikincil" data-is="reddet" data-id="${i.id}">Reddet</button>`
        : `<button class="ikincil" data-is="detay" data-id="${i.id}">Yorumlar (${IcerikServisi.yorumlar(i.id).length})</button><button class="ikincil" data-is="begen" data-id="${i.id}">Beğen</button><button class="ikincil" data-is="kaydet" data-id="${i.id}">Kaydet</button>`}</div></article>`;
  },
  liste(l, onay) { return l.length ? l.map(i => this.kart(i, onay)).join('') : '<p>Gösterilecek içerik yok.</p>'; },
  akis(el) {
    el.innerHTML = `<form id="aramaForm" class="satir">
      <input name="kelime" placeholder="Anahtar kelime" aria-label="Anahtar kelime" value="${kacis(this.filtre.kelime || '')}">
      <select name="fakulteId" aria-label="Fakülte"><option value="0">Tüm fakülteler</option>${secenekler(FAKULTELER)}</select>
      <select name="kategoriId" aria-label="Kategori"><option value="0">Tüm kategoriler</option>${secenekler(KATEGORILER)}</select>
      <button>Ara</button></form><div>${this.liste(IcerikServisi.ara(this.filtre).sort((a, b) => (b.tip === 'acil') - (a.tip === 'acil') || b.id - a.id))}</div>`;
    const f = $('#aramaForm');
    f.fakulteId.value = this.filtre.fakulteId || 0;
    f.kategoriId.value = this.filtre.kategoriId || 0;
  },
  yeni(el) {
    const uretici = GirisServisi.aktif.haberOlusturabilirMi();
    el.innerHTML = `<h2>Yeni içerik</h2><form id="yeniForm">
      <label>İçerik türü<select name="tip">${uretici ? '<option value="haber">Kampüs Haberi</option><option value="etkinlik">Etkinlik Duyurusu</option>' : ''}<option value="acil">Acil Duyuru</option></select></label>
      <label>Başlık<input name="baslik" required></label>
      <label>Metin<textarea name="metin" rows="4" required></textarea></label>
      <label>Fakülte<select name="fakulteId">${secenekler(FAKULTELER)}</select></label>
      <label>Kategori<select name="kategoriId">${secenekler(KATEGORILER)}</select></label>
      <fieldset id="etkinlikAlani" hidden disabled><label>Etkinlik tarihi<input type="date" name="etkinlikTarihi" min="${TarihYardimcisi.bugun()}" required></label>
      <label>Etkinlik yeri<input name="konum" required></label><label><span><input type="checkbox" name="kayitGerekli"> Kayıt gerekli</span></label></fieldset>
      <button>Onaya gönder</button></form>`;
  },
  kayitli(el) { el.innerHTML = this.liste(IcerikServisi.kaydedilenler(GirisServisi.aktif)); },
  onay(el) { el.innerHTML = this.liste(OnayServisi.bekleyenler(), true); },
  bildirim(el) {
    const l = Depo.veri.bildirimler.filter(b => b.kullaniciId === GirisServisi.aktif.id).reverse();
    el.innerHTML = l.map(b => `<article>${kacis(b.mesaj)}<div class="bilgi">${b.tarih}</div></article>`).join('') || '<p>Henüz bildiriminiz yok.</p>';
  },
  rapor(el) { el.innerHTML = `<pre>${kacis(RaporServisi.olustur())}</pre><button data-is="indir">rapor.txt indir</button>`; },
  detay(id) {
    const i = IcerikServisi.yayindakiGetir(id);
    $('#pencere').innerHTML = `<h2>${kacis(i.baslik)}</h2><p>${kacis(i.metin)}</p><h3>Yorumlar</h3>
      ${IcerikServisi.yorumlar(id).map(y => `<p><b>${Depo.kullanici(y.kullaniciId).adSoyad}:</b> ${kacis(y.metin)}</p>`).join('') || '<p>Henüz yorum yok.</p>'}
      ${GirisServisi.aktif ? `<form id="yorumForm" data-id="${id}"><textarea name="metin" aria-label="Yorumunuz" required></textarea><button>Yorum yap</button></form>` : '<p class="bilgi">Yorum yapmak için giriş yapın.</p>'}
      <div class="satir"><button class="ikincil" data-is="kapat">Kapat</button></div>`;
    if (!$('#pencere').open) $('#pencere').showModal();
  },
  mesaj(metin, hata = false) {
    // Pencere açıkken mesaj onun içinde görünmeli
    ($('#pencere').open ? $('#pencere') : document.body).append($('#mesaj'));
    $('#mesaj').textContent = metin;
    $('#mesaj').className = hata ? 'hata' : '';
    clearTimeout(this.zaman);
    this.zaman = setTimeout(() => $('#mesaj').textContent = '', 3500);
  }
};
