import type { Profil } from '@/lib/korisnik';
import { useT } from './Jezik';

// Osnovni podaci korisnika. Ista polja su u registraciji (prazna) i na profilu (popunjena).
export default function PoljaKorisnika({ profil, sifra }: { profil?: Profil; sifra?: React.ReactNode }) {
  const t = useT();

  return (
    <>
      <div className="polja">
        <label className="polje">{t('Ime')}<input name="ime" defaultValue={profil?.ime} maxLength={30} autoComplete="given-name" required /></label>
        <label className="polje">{t('Prezime')}<input name="prezime" defaultValue={profil?.prezime} maxLength={40} autoComplete="family-name" required /></label>
      </div>
      <div className="polja">
        <label className="polje">Email<input name="email" type="email" defaultValue={profil?.email} maxLength={60} autoComplete="email" required /></label>
        <label className="polje">{t('Telefon')}<input name="telefon" type="tel" defaultValue={profil?.telefon} pattern="[0-9+ \-\/]{6,20}" maxLength={20} placeholder="06x xxx xxx" autoComplete="tel" required /></label>
      </div>
      <div className="polja">
        <label className="polje">{t('Datum rođenja')}<input name="datum_rodjenja" type="date" defaultValue={profil?.datum_rodjenja} min="1900-01-01" max={new Date().toISOString().slice(0, 10)} autoComplete="bday" required /></label>
        <label className="polje">{t('Grad')}<input name="grad" defaultValue={profil?.grad} maxLength={40} placeholder={t('npr. {}', 'Sarajevo')} required /></label>
      </div>
      <div className="polja">
        <label className="polje">{t('Korisničko ime')}<input name="korisnicko_ime" defaultValue={profil?.korisnicko_ime} maxLength={20} autoComplete="username" autoCapitalize="none" required /></label>
        {sifra}
      </div>
    </>
  );
}
