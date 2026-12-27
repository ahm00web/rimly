import { ocijeniGumu, type Osobine } from '@/lib/sigurnost';
import Ikona from './Ikone';
import { useT } from './Jezik';

const ikone = { Ispravna: 'stit', 'Uz upozorenje': 'trokut', 'Nije za cestu': 'reciklaza' } as const;

// Ikona i ocjena, npr. "Ispravna". Pravilo je u lib/sigurnost.ts.
export default function OcjenaGume({ osobine }: { osobine: Osobine }) {
  const t = useT();
  const ocjena = ocijeniGumu(osobine);

  return (
    <span className={ocjena === 'Uz upozorenje' ? 'ocjena upozorenje' : 'ocjena'}>
      <Ikona ime={ikone[ocjena]} />
      {t(ocjena)}
    </span>
  );
}
