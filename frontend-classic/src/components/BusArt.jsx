// A simple drawing of a bus on a road, used as decoration.
export default function BusArt() {
  return (
    <svg className="bus-art" viewBox="0 0 320 170" aria-hidden="true">
      <circle cx="268" cy="36" r="22" fill="#2dd4bf" opacity="0.45" />
      <path d="M0 128 Q70 74 140 128 T320 118 V150 H0Z" fill="#182022" opacity="0.5" />
      <rect y="146" width="320" height="18" fill="#182022" />
      <path d="M12 155h40M84 155h40M156 155h40M228 155h40" stroke="#2dd4bf" strokeWidth="3" />
      <rect x="54" y="62" width="210" height="76" rx="16" fill="#f1f5f9" />
      <rect x="54" y="108" width="210" height="10" fill="#2dd4bf" />
      <g fill="#243437">
        {[68, 104, 140, 176].map((x) => <rect key={x} x={x} y="74" width="28" height="26" rx="5" />)}
        <path d="M214 74h34a8 8 0 0 1 8 8v18h-42Z" />
      </g>
      <g fill="#182022" stroke="#2dd4bf" strokeWidth="5">
        <circle cx="100" cy="139" r="15" />
        <circle cx="220" cy="139" r="15" />
      </g>
    </svg>
  );
}
