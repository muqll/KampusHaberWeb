package exception;

/** Dosya okuma/yazma işlemi başarısız olduğunda fırlatılır. */
public class DosyaIslemException extends KampusException {

    public DosyaIslemException(String mesaj) {
        super(mesaj);
    }

    @Override
    public String getHataKodu() {
        return "DOSYA-500";
    }
}
