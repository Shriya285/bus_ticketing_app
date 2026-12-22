const STEPS = [
  ["Search", "Choose your cities and travel date."],
  ["Pick seats", "Tap up to 6 seats on the seat map."],
  ["Travel", "Your ticket is under My bookings. Cancel any time before departure."],
];

export default function HowItWorks() {
  return (
    <section>
      <h2>How it works</h2>
      <ol className="steps">
        {STEPS.map(([title, text]) => (
          <li key={title} className="card">
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
