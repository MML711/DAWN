// DAWN's logo mark: a sun rising over the horizon, as in docs/logo-light.svg.
// The box runs from the rays' tips to the horizon's bottom edge, so with
// align-items: baseline the horizon sits on the text's baseline. It takes the
// text color unless given one; screen readers skip it.
const RAYS = [
  "M81.76 -25.56L93.98 -30.01",
  "M69.39 -41.69L76.84 -52.34",
  "M50 -47.8L50 -60.8",
  "M30.61 -41.69L23.16 -52.34",
  "M18.24 -25.56L6.02 -30.01",
];

const SunMark = (props) => (
  <svg
    viewBox="0 -64.8 100 64.8"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="8"
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    <path d="M4 -4H96" />
    <path d="M25 -14A25 25 0 0 1 75 -14Z" stroke="none" />
    {RAYS.map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);

export default SunMark;
