type Props = { naziv: string; ime: string; opcije: Record<string, React.ReactNode>; izabrano?: string };

// Dugmad od kojih je jedno izabrano. Dok korisnik nista ne izabere, to je prvo.
export default function Izbor({ naziv, ime, opcije, izabrano = Object.keys(opcije)[0] }: Props) {
  return (
    <fieldset className="izbor">
      <legend>{naziv}</legend>
      <div className="red">
        {Object.entries(opcije).map(([vrijednost, tekst]) => (
          <label key={vrijednost} className="pilula">
            <input type="radio" name={ime} value={vrijednost} defaultChecked={vrijednost === izabrano} />{tekst}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
