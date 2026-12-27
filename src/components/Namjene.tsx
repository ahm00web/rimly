import { Link } from 'react-router';
import { namjene } from '@/lib/namjene';
import CrtezNamjene from './CrtezNamjene';
import { useT } from './Jezik';

// Red crteza: za sta moze posluziti stara guma. Klik pokaze gume koje se poklanjaju bas za to.
export default function Namjene({ izabrana }: { izabrana?: string | null }) {
  const t = useT();

  return (
    <ul className="namjene-red">
      {namjene.map(({ naziv, opis }) => (
        <li key={naziv}>
          <Link to={naziv === izabrana ? '/stare-gume' : `/stare-gume?namjena=${encodeURIComponent(naziv)}`} aria-current={naziv === izabrana ? 'true' : undefined}>
            <CrtezNamjene naziv={naziv} />
            <strong>{t(naziv)}</strong>
          </Link>
          <p>{t(opis)}</p>
        </li>
      ))}
    </ul>
  );
}
