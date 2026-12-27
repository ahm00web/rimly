import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import DonjiMeni from './components/DonjiMeni';
import Footer from './components/Footer';
import Header from './components/Header';
import { usePodaci } from './Podaci';
import Kategorija from './stranice/Kategorija';
import NijeNadjeno from './stranice/NijeNadjeno';
import Objavi from './stranice/Objavi';
import OglasStranica from './stranice/OglasStranica';
import Pocetna from './stranice/Pocetna';
import Pokloni from './stranice/Pokloni';
import Pomoc from './stranice/Pomoc';
import Prijava from './stranice/Prijava';
import Privatnost from './stranice/Privatnost';
import Profil from './stranice/Profil';
import Provjera from './stranice/Provjera';
import Registracija from './stranice/Registracija';
import Sacuvano from './stranice/Sacuvano';
import StareGume from './stranice/StareGume';

// Sve adrese aplikacije na jednom mjestu
export default function App() {
  const { profil } = usePodaci();
  const { pathname, hash } = useLocation();

  // Nova stranica krece od vrha, a link kao /pomoc#oznaka od tog dijela
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  // Velicina teksta i animacije su izabrane na profilu, a po ovome ih cita stil.css
  useEffect(() => {
    document.documentElement.dataset.tekst = profil?.tekst ?? '';
    document.documentElement.dataset.animacije = profil?.animacije ?? '';
  }, [profil]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/registracija" element={<Registracija />} />
        <Route path="/prijava" element={<Prijava />} />
        <Route path="/privatnost" element={<Privatnost />} />
        <Route element={<SamoPrijavljeni />}>
          <Route path="/" element={<Pocetna />} />
          <Route path="/oglas/:id" element={<OglasStranica />} />
          <Route path="/objavi" element={<Objavi />} />
          <Route path="/pokloni" element={<Pokloni />} />
          <Route path="/provjera" element={<Provjera />} />
          <Route path="/stare-gume" element={<StareGume />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/sacuvano" element={<Sacuvano />} />
          <Route path="/pomoc" element={<Pomoc />} />
          <Route path="/:kategorija" element={<Kategorija />} />
          <Route path="*" element={<NijeNadjeno />} />
        </Route>
      </Routes>
      {profil && <Footer />}
      {profil && <DonjiMeni />}
    </>
  );
}

// Ko nije prijavljen, prvi put vidi registraciju, a svaki sljedeci put prijavu
function SamoPrijavljeni() {
  const { profil } = usePodaci();
  const { pathname, search } = useLocation();
  if (profil) return <Outlet />;
  return <Navigate to={localStorage.getItem('imaProfil') ? '/prijava' : '/registracija'} state={{ nazad: pathname + search }} replace />;
}
