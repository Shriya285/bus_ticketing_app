import { dateKey } from "../utils";

export default function SearchBar({ cities, search, onChange }) {
  const set = (field) => (e) => onChange({ ...search, [field]: e.target.value });
  const swap = () => onChange({ ...search, from: search.to, to: search.from });

  return (
    <div className="search" role="search">
      <label>From
        <select value={search.from} onChange={set("from")}>
          <option value="">Any city</option>
          {cities.map((city) => <option key={city}>{city}</option>)}
        </select>
      </label>
      <button type="button" className="swap" onClick={swap} aria-label="Swap cities">⇄</button>
      <label>To
        <select value={search.to} onChange={set("to")}>
          <option value="">Any city</option>
          {cities.map((city) => <option key={city}>{city}</option>)}
        </select>
      </label>
      <label>Travel date
        <input type="date" min={dateKey(new Date())} value={search.date} onChange={set("date")} />
      </label>
      <button type="button" className="btn ghost" onClick={() => onChange({ from: "", to: "", date: "" })}>
        Clear
      </button>
    </div>
  );
}
