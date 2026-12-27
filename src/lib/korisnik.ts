// Kako izgledaju podaci koje server vrati o korisniku i njegovoj garazi

export type Profil = {
  id: number;
  ime: string;
  prezime: string;
  email: string;
  korisnicko_ime: string;
  telefon: string;
  datum_rodjenja: string;
  grad: string;
  kontakt: string;
  napomena: string;
  avatar: string;
  tekst: string;
  animacije: string;
  napravljen: string;
  zapamti: number; // 1 ako je pri prijavi oznacio "Zapamti me"
};
export type Guma = { id: number; dimenzija: string; sezona: string; dot: string; sara: string };
export type Auto = { id: number; naziv: string; godina: string; gume: Guma[] };
