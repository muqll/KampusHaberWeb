class KampusException extends Error {}
class BosAlanException extends KampusException {
  constructor(alan) { super(`${alan} boş olamaz.`); }
}
class KayitBulunamadiException extends KampusException {
  constructor(tur, id) { super(`${tur} bulunamadı: ${id}`); }
}
class YetkisizIslemException extends KampusException {
  constructor(rol, islem) { super(`${rol} rolü için yetkisiz işlem: ${islem}`); }
}
