package service;

import exception.KampusException;
import exception.YetkisizIslemException;
import model.user.Kullanici;
import repository.KullaniciRepository;
import util.DosyaYoneticisi;
import util.TarihYardimcisi;

public class GirisServisi {
    private final KullaniciRepository kullaniciRepository;
    private final DosyaYoneticisi dosyaYoneticisi;
    private Kullanici aktifKullanici;

    public GirisServisi(KullaniciRepository kullaniciRepository, DosyaYoneticisi dosyaYoneticisi) {
        this.kullaniciRepository = kullaniciRepository;
        this.dosyaYoneticisi = dosyaYoneticisi;
    }

    public Kullanici girisYap(String eposta) throws KampusException {
        Kullanici kullanici = kullaniciRepository.bul(eposta);
        if (!kullanici.isAktif()) {
            throw new YetkisizIslemException(kullanici.rolGetir(), "pasif hesapla giriş");
        }
        aktifKullanici = kullanici;
        dosyaYoneticisi.satirEkle("giris_kayitlari.txt",
                TarihYardimcisi.simdiMetin() + " - " + kullanici.getEposta());
        return kullanici;
    }

    public void cikisYap() {
        aktifKullanici = null;
    }

    public boolean girisYapildiMi() {
        return aktifKullanici != null;
    }

    public Kullanici getAktifKullanici() {
        return aktifKullanici;
    }
}
