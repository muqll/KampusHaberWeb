class Kullanici {
  constructor(id, adSoyad, eposta) {
    Object.assign(this, { id, adSoyad, eposta, aktif: true });
  }
  haberOlusturabilirMi() { return false; }
  onaylayabilirMi() { return false; }
}
class Ogrenci extends Kullanici { rol = 'Öğrenci'; }
class Akademisyen extends Kullanici { rol = 'Akademisyen'; haberOlusturabilirMi() { return true; } }
class KulupBaskani extends Kullanici { rol = 'Kulüp Başkanı'; haberOlusturabilirMi() { return true; } }
class Editor extends Kullanici { rol = 'Editör'; onaylayabilirMi() { return true; } }
class Admin extends Kullanici { rol = 'Admin'; onaylayabilirMi() { return true; } }
