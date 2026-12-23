// a phone with a terminal prompt cut out of it; build/icon.svg is the same drawing
const Logo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="var(--accent)" role="img" aria-label="Moblog">
    <path
      fillRule="evenodd"
      d="M88 16H168A32 32 0 0 1 200 48V208A32 32 0 0 1 168 240H88A32 32 0 0 1 56 208V48A32 32 0 0 1 88 16ZM112 32A6 6 0 0 0 112 44H144A6 6 0 0 0 144 32ZM84 88L120 124L84 160L100 176L152 124L100 72ZM112 188V208H172V188Z"
    />
  </svg>
);

export default Logo;
