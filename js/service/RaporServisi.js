const RaporServisi = {
  olustur() {
    const tum = Depo.icerikler(), yayinda = tum.filter(i => i.yayinda).length;
    return [
      `=== KAMPÜS HABER RAPORU (${TarihYardimcisi.simdiMetin()}) ===`,
      `Toplam içerik : ${tum.length}`,
      `Yayında       : ${yayinda}`,
      `Onay bekleyen : ${tum.length - yayinda}`,
      ...tum.map(i => `[${i.tipAdi}] #${i.id} - ${i.baslik} | Oluşturan: ${Depo.kullanici(i.yazarId).adSoyad} | ${IcerikServisi.begeniSayisi(i.id)} beğeni${i.yayinda ? '' : ' | ONAY BEKLİYOR'}`)
    ].join('\n');
  },
  indir() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([this.olustur()], { type: 'text/plain;charset=utf-8' }));
    a.download = 'rapor.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  }
};
