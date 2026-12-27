import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { JezikStranice } from './components/Jezik';
import { PodaciAplikacije } from './Podaci';
import './stil.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <JezikStranice>
        <PodaciAplikacije>
          <App />
        </PodaciAplikacije>
      </JezikStranice>
    </BrowserRouter>
  </StrictMode>,
);
