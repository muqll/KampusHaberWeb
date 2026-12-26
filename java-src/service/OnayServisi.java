package service;

import exception.KampusException;
import exception.KayitBulunamadiException;
import exception.YetkisizIslemException;
import model.content.Icerik;
import model.interaction.EmailBildirimi;
import model.interaction.UygulamaBildirimi;
import model.user.Kullanici;
import repository.IcerikRepository;
import util.IdUretici;

import java.util.ArrayList;
import java.util.List;

public class OnayServisi {
    private final IcerikRepository icerikRepository;
    private final IcerikServisi icerikServisi;

    public OnayServisi(IcerikRepository icerikRepository, IcerikServisi icerikServisi) {
        this.icerikRepository = icerikRepository;
        this.icerikServisi = icerikServisi;
    }

    public List<Icerik> onayBekleyenler() {
        List<Icerik> sonuc = new ArrayList<>();
        for (Icerik i : icerikRepository.tumunuGetir()) {
            if (!i.isYayinda()) {
                sonuc.add(i);
            }
        }
        return sonuc;
    }

    public void onayla(Kullanici onaylayan, int id) throws KampusException {
        Icerik icerik = bekleyenGetir(onaylayan, id);
        icerik.yayinla();
        bildir(icerik, "'" + icerik.getBaslik() + "' yayınlandı.");
    }

    public void reddet(Kullanici onaylayan, int id, String gerekce) throws KampusException {
        Icerik icerik = bekleyenGetir(onaylayan, id);
        bildir(icerik, "'" + icerik.getBaslik() + "' reddedildi: " + gerekce);
        icerikRepository.sil(id);
    }

    private Icerik bekleyenGetir(Kullanici onaylayan, int id) throws KampusException {
        if (!onaylayan.onaylayabilirMi()) {
            throw new YetkisizIslemException(onaylayan.rolGetir(), "içerik onaylama");
        }
        Icerik icerik = icerikRepository.bul(id);
        if (icerik.isYayinda()) {
            throw new KayitBulunamadiException("Onay bekleyen içerik", id);
        }
        return icerik;
    }

    private void bildir(Icerik icerik, String mesaj) {
        Kullanici yazar = icerikServisi.yazarGetir(icerik);
        if (yazar == null) {
            return;
        }
        new EmailBildirimi(IdUretici.yeniGenelId(), mesaj, yazar.getEposta()).bildir(mesaj);
        new UygulamaBildirimi(IdUretici.yeniGenelId(), mesaj, yazar.getId()).bildir(mesaj);
    }
}
