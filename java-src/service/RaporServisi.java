package service;

import exception.KampusException;
import model.content.Icerik;
import repository.IcerikRepository;
import util.DosyaYoneticisi;
import util.TarihYardimcisi;

import java.util.ArrayList;
import java.util.List;

public class RaporServisi {
    private static final String DOSYA = "rapor.txt";

    private final IcerikRepository icerikRepository;
    private final IcerikServisi icerikServisi;
    private final DosyaYoneticisi dosyaYoneticisi;

    public RaporServisi(IcerikRepository icerikRepository, IcerikServisi icerikServisi,
                        DosyaYoneticisi dosyaYoneticisi) {
        this.icerikRepository = icerikRepository;
        this.icerikServisi = icerikServisi;
        this.dosyaYoneticisi = dosyaYoneticisi;
    }

    public List<String> raporOlustur() {
        List<String> satirlar = new ArrayList<>();
        int yayinda = icerikServisi.yayindakiIcerikler().size();
        satirlar.add("=== KAMPÜS HABER RAPORU (" + TarihYardimcisi.simdiMetin() + ") ===");
        satirlar.add("Toplam içerik : " + icerikRepository.kayitSayisi());
        satirlar.add("Yayında       : " + yayinda);
        satirlar.add("Onay bekleyen : " + (icerikRepository.kayitSayisi() - yayinda));
        for (Icerik i : icerikRepository.tumunuGetir()) {
            satirlar.add(i + " | Oluşturan: " + icerikServisi.yazarAdi(i)
                    + " | " + icerikServisi.begeniSayisi(i.getId()) + " beğeni"
                    + (i.isYayinda() ? "" : " | ONAY BEKLİYOR"));
        }
        return satirlar;
    }

    public String raporuDosyayaYaz() throws KampusException {
        dosyaYoneticisi.yaz(DOSYA, raporOlustur());
        return dosyaYoneticisi.tamYol(DOSYA);
    }
}
