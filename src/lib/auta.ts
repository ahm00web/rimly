// Auta kojima znamo fabricke dimenzije guma i raspon vijaka. Svaki red ima dva izvora, spisak je u README.md.
// Ko nema svoje auto ovdje, sam upise dimenziju.

export type Model = { naziv: string; godine: string; dimenzije: string[]; raspon: string; napomena?: string };

export const modeli: Model[] = [
  { naziv: 'VW Golf 4', godine: '1997-2006', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17'], raspon: '5x100' },
  { naziv: 'VW Golf 5', godine: '2003-2009', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17'], raspon: '5x112' },
  { naziv: 'VW Golf 6', godine: '2008-2014', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17'], raspon: '5x112' },
  { naziv: 'VW Golf 7', godine: '2012-2020', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17', '225/40 R18'], raspon: '5x112' },
  { naziv: 'VW Golf 8', godine: 'od 2019', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17', '225/40 R18'], raspon: '5x112' },
  { naziv: 'VW Passat B5', godine: '2000-2005', dimenzije: ['195/65 R15', '205/55 R16'], raspon: '5x112' },
  { naziv: 'VW Passat B6', godine: '2005-2010', dimenzije: ['215/55 R16', '235/45 R17'], raspon: '5x112' },
  { naziv: 'VW Passat B7', godine: '2010-2015', dimenzije: ['205/55 R16', '215/55 R16', '235/45 R17'], raspon: '5x112' },
  { naziv: 'VW Passat B8', godine: '2014-2019', dimenzije: ['215/60 R16', '215/55 R17', '235/45 R18'], raspon: '5x112' },
  { naziv: 'Škoda Octavia 1', godine: '1996-2010', dimenzije: ['175/80 R14', '195/65 R15'], raspon: '5x100' },
  { naziv: 'Škoda Octavia 2', godine: '2005-2012', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17'], raspon: '5x112' },
  { naziv: 'Škoda Octavia 3', godine: '2013-2020', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17', '225/40 R18'], raspon: '5x112' },
  { naziv: 'Opel Astra G', godine: '1998-2005', dimenzije: ['185/65 R15', '195/65 R15', '205/55 R16'], raspon: '4x100' },
  { naziv: 'Opel Astra H', godine: '2004-2014', dimenzije: ['195/65 R15', '205/55 R16'], raspon: '5x110', napomena: 'Slabije izvedbe imaju 4 vijka, 4x100.' },
  { naziv: 'Opel Astra J', godine: '2009-2015', dimenzije: ['205/55 R16', '205/60 R16', '215/50 R17', '225/45 R18'], raspon: '5x105', napomena: 'Neki motori imaju raspon 5x115.' },
  { naziv: 'Audi A4 B8', godine: '2008-2015', dimenzije: ['225/50 R17', '245/45 R17', '245/40 R18'], raspon: '5x112' },
  { naziv: 'BMW Serija 3 E46', godine: '1998-2006', dimenzije: ['195/65 R15', '205/55 R16', '225/45 R17'], raspon: '5x120' },
  { naziv: 'BMW Serija 3 E90', godine: '2005-2013', dimenzije: ['205/55 R16', '225/45 R17'], raspon: '5x120' },
  { naziv: 'Renault Clio 3', godine: '2005-2012', dimenzije: ['165/65 R15', '175/65 R15', '185/60 R15', '185/65 R15'], raspon: '4x100', napomena: 'Sportska izvedba ima 5x108.' },
  { naziv: 'Renault Clio 4', godine: '2012-2019', dimenzije: ['185/65 R15', '195/55 R16', '205/45 R17'], raspon: '4x100', napomena: 'Sportska izvedba ima 5x114.3.' },
];
