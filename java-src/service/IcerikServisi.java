package service;

import exception.BosAlanException;
import exception.KampusException;
import exception.KayitBulunamadiException;
import exception.YetkisizIslemException;
import model.content.*;
import model.interaction.Begeni;
import model.interaction.KaydedilenIcerik;
import model.interaction.Yorum;
import model.user.Kullanici;
import repository.IcerikRepository;
import repository.YorumRepository;
import util.GirdiKontrol;
import util.IdUretici;
import util.TarihYardimcisi;

import java.time.LocalDate;
import java.util.*;
import java.util.function.Predicate;

public class IcerikServisi {
    private final IcerikRepository icerikRepository;
    private final YorumRepository yorumRepository;
    private final List<Fakulte> fakulteler = new ArrayList<>();
    private final List<Kategori> kategoriler = new ArrayList<>();
    private final List<Begeni> begeniler = new ArrayList<>();
    private final List<KaydedilenIcerik> kaydedilenler = new ArrayList<>();
    // İçerik id -> oluşturan, kullanıcı id -> yorum yazan
    private final Map<Integer, Kullanici> yazarlar = new HashMap<>();
    private final Map<Integer, Kullanici> yorumcular = new HashMap<>();

    public IcerikServisi(IcerikRepository icerikRepository, YorumRepository yorumRepository) {
        this.icerikRepository = icerikRepository;
        this.yorumRepository = yorumRepository;
    }

    public void fakulteEkle(Fakulte fakulte) { fakulteler.add(fakulte); }
    public void kategoriEkle(Kategori kategori) { kategoriler.add(kategori); }
    public List<Fakulte> getFakulteler() { return fakulteler; }
    public List<Kategori> getKategoriler() { return kategoriler; }

    public Icerik haberOlustur(Kullanici yazar, String baslik, String metin,
                               Fakulte fakulte, Kategori kategori) throws KampusException {
        yetkiKontrol(yazar);
        return kaydetVeDondur(yazar, new KampusHaberi(IdUretici.yeniIcerikId(), baslik, metin,
                TarihYardimcisi.bugun(), fakulte, kategori, yazar.getAdSoyad(), ""));
    }

    public Icerik etkinlikOlustur(Kullanici yazar, String baslik, String metin, Fakulte fakulte,
                                  Kategori kategori, LocalDate tarih, String yer) throws KampusException {
        yetkiKontrol(yazar);
        return kaydetVeDondur(yazar, new EtkinlikDuyurusu(IdUretici.yeniIcerikId(), baslik, metin,
                TarihYardimcisi.bugun(), fakulte, kategori, tarih, yer, false));
    }

    public Icerik acilDuyuruOlustur(Kullanici yazar, String baslik, String metin,
                                    Fakulte fakulte, Kategori kategori) throws KampusException {
        // Acil duyuruyu içerik üreticileri ve onay yetkilileri girebilir
        if (!yazar.haberOlusturabilirMi() && !yazar.onaylayabilirMi()) {
            throw new YetkisizIslemException(yazar.rolGetir(), "acil duyuru oluşturma");
        }
        return kaydetVeDondur(yazar, new AcilDuyuru(IdUretici.yeniIcerikId(), baslik, metin,
                TarihYardimcisi.bugun(), fakulte, kategori, 5, TarihYardimcisi.bugun().plusDays(7)));
    }

    private void yetkiKontrol(Kullanici yazar) throws YetkisizIslemException {
        if (!yazar.haberOlusturabilirMi()) {
            throw new YetkisizIslemException(yazar.rolGetir(), "içerik oluşturma");
        }
    }

    private Icerik kaydetVeDondur(Kullanici yazar, Icerik icerik) throws BosAlanException {
        icerikRepository.ekle(icerik);
        yazarlar.put(icerik.getId(), yazar);
        return icerik;
    }

    public Kullanici yazarGetir(Icerik icerik) { return yazarlar.get(icerik.getId()); }

    public String yazarAdi(Icerik icerik) {
        Kullanici yazar = yazarGetir(icerik);
        return yazar == null ? "-" : yazar.getAdSoyad();
    }

    public List<Icerik> yayindakiIcerikler() { return filtrele(i -> true); }

    private List<Icerik> filtrele(Predicate<Icerik> kosul) {
        List<Icerik> sonuc = new ArrayList<>();
        for (Icerik i : icerikRepository.tumunuGetir()) {
            if (i.isYayinda() && kosul.test(i)) {
                sonuc.add(i);
            }
        }
        return sonuc;
    }

    public Icerik yayindakiIcerikGetir(int id) throws KampusException {
        Icerik icerik = icerikRepository.bul(id);
        if (!icerik.isYayinda()) {
            throw new KayitBulunamadiException("Yayındaki içerik", id);
        }
        return icerik;
    }

    // Overloading: farklı parametrelerle arama
    public List<Icerik> ara(String kelime) throws KampusException {
        GirdiKontrol.bosKontrol(kelime, "Arama kelimesi");
        return filtrele(i -> i.ara(kelime));
    }

    public List<Icerik> ara(Fakulte fakulte) {
        return filtrele(i -> i.getFakulte().getId() == fakulte.getId());
    }

    public List<Icerik> ara(Kategori kategori) {
        return filtrele(i -> i.getKategori().getId() == kategori.getId());
    }

    public List<Icerik> ara(String kelime, Fakulte fakulte) throws KampusException {
        List<Icerik> sonuc = new ArrayList<>(icerikRepository.ara(kelime, fakulte));
        sonuc.removeIf(i -> !i.isYayinda());
        return sonuc;
    }

    public void yorumYap(Kullanici kullanici, int icerikId, String metin) throws KampusException {
        yayindakiIcerikGetir(icerikId);
        GirdiKontrol.bosKontrol(metin, "Yorum");
        yorumRepository.ekle(new Yorum(IdUretici.yeniYorumId(), kullanici.getId(), icerikId, metin));
        yorumcular.put(kullanici.getId(), kullanici);
    }

    public List<Yorum> yorumlariGetir(int icerikId) {
        return yorumRepository.icerigeGoreListele(icerikId);
    }

    public String yorumYazari(Yorum yorum) {
        Kullanici k = yorumcular.get(yorum.getKullaniciId());
        return k == null ? "-" : k.getAdSoyad();
    }

    public void begen(Kullanici kullanici, int icerikId) throws KampusException {
        yayindakiIcerikGetir(icerikId);
        for (Begeni b : begeniler) {
            if (b.getKullaniciId() == kullanici.getId() && b.getIcerikId() == icerikId) {
                throw new YetkisizIslemException(kullanici.rolGetir(), "aynı içeriği tekrar beğenme");
            }
        }
        begeniler.add(new Begeni(IdUretici.yeniGenelId(), kullanici.getId(), icerikId));
    }

    public int begeniSayisi(int icerikId) {
        int sayi = 0;
        for (Begeni b : begeniler) {
            if (b.getIcerikId() == icerikId) {
                sayi++;
            }
        }
        return sayi;
    }

    public void kaydet(Kullanici kullanici, int icerikId) throws KampusException {
        yayindakiIcerikGetir(icerikId);
        for (KaydedilenIcerik k : kaydedilenler) {
            if (k.getKullaniciId() == kullanici.getId() && k.getIcerikId() == icerikId) {
                throw new YetkisizIslemException(kullanici.rolGetir(), "aynı içeriği tekrar kaydetme");
            }
        }
        kaydedilenler.add(new KaydedilenIcerik(IdUretici.yeniGenelId(), kullanici.getId(), icerikId));
    }

    public List<Icerik> kaydedilenleriGetir(Kullanici kullanici) {
        return filtrele(i -> kaydedilenler.stream().anyMatch(
                k -> k.getKullaniciId() == kullanici.getId() && k.getIcerikId() == i.getId()));
    }
}
