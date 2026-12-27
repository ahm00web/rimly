import { useState } from 'react';
import { useT } from './Jezik';

// Na telefonu otvori meni za dijeljenje, a gdje ga nema kopira link
export default function Podijeli({ naslov }: { naslov: string }) {
  const t = useT();
  const [kopiran, setKopiran] = useState(false);

  async function podijeli() {
    if (navigator.share) {
      navigator.share({ title: naslov, url: location.href }).catch(() => {}); // korisnik je odustao
    } else {
      await navigator.clipboard.writeText(location.href);
      setKopiran(true);
    }
  }

  return <button type="button" className="podijeli" onClick={podijeli}>{t(kopiran ? 'Link je kopiran' : 'Podijeli')}</button>;
}
