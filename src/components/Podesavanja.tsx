import { useRef } from 'react';
import { posalji } from '@/api';
import Avatar from '@/components/Avatar';
import Izbor from '@/components/Izbor';
import { useJezik, useT } from '@/components/Jezik';
import PoljaKorisnika from '@/components/PoljaKorisnika';
import { usePodaci } from '@/Podaci';
import useSlanje from '@/useSlanje';

// Forma na profilu. Na serveru je to PUT /api/profil u server/korisnici.ts
export default function Podesavanja() {
  const t = useT();
  const { jezik, setJezik } = useJezik();
  const { profil, osvjezi } = usePodaci();
  const novaSifra = useRef<HTMLInputElement>(null);
  const [poruka, naSlanje, ceka] = useSlanje(sacuvaj);

  async function sacuvaj(forma: FormData) {
    const greska = await posalji('PUT', '/profil', Object.fromEntries(forma));
    if (greska) return greska;
    setJezik(String(forma.get('jezik')));
    await osvjezi();
    novaSifra.current!.value = ''; // sifra ne ostaje u polju
    return 'Sačuvano.';
  }

  if (!profil) return null;

  return (
    <form onSubmit={naSlanje} className="forma podesavanja">
      <section className="korak">
        <h2>{t('Moji podaci')}</h2>
        <PoljaKorisnika profil={profil} />
        <Izbor naziv={t('Kako da ti se kupci jave')} ime="kontakt" izabrano={profil.kontakt} opcije={{ 'Poruka i poziv': t('Poruka i poziv'), 'Samo poruka': t('Samo poruka'), 'Samo poziv': t('Samo poziv') }} />
        <label className="polje">{t('Napomena za kupce, sama se upiše u opis oglasa')}<textarea name="napomena" rows={3} defaultValue={profil.napomena} maxLength={160} placeholder={t('npr. radim do 16 h, gume možeš pogledati vikendom')} /></label>
        <Izbor naziv={t('Avatar')} ime="avatar" izabrano={profil.avatar} opcije={{
          narandzast: <><Avatar ime={profil.ime} izgled="narandzast" />{t('Narandžast')}</>,
          bijel: <><Avatar ime={profil.ime} izgled="bijel" />{t('Bijel')}</>,
          felga: <><Avatar izgled="felga" />{t('Točak')}</>,
        }} />
      </section>

      <section className="korak">
        <h2>{t('Izgled stranice')}</h2>
        <Izbor key={jezik} naziv={t('Jezik')} ime="jezik" izabrano={jezik} opcije={{ bs: 'BIH', en: 'ENG' }} />
        <Izbor naziv={t('Veličina teksta')} ime="tekst" izabrano={profil.tekst} opcije={{ obican: t('Običan'), veci: t('Veći') }} />
        <Izbor naziv={t('Animacije')} ime="animacije" izabrano={profil.animacije} opcije={{ da: t('Uključene'), ne: t('Isključene') }} />
      </section>

      <section className="korak">
        <h2>{t('Šifra')}</h2>
        <label className="polje">{t('Nova šifra')}<input ref={novaSifra} name="novaSifra" type="password" autoComplete="new-password" placeholder={t('Ostavi prazno ako je ne mijenjaš')} /></label>
      </section>

      <div className="forma-dno">
        <span role="status">{!ceka && t(poruka)}</span>
        <button className="dugme" disabled={ceka}>{t('Sačuvaj promjene')}</button>
      </div>
    </form>
  );
}
