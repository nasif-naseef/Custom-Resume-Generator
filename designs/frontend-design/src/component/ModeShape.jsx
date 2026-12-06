// Each audience mode has a riso "sticker" shape, used as a mode key.
const SHAPES = {
  student: <circle cx="12" cy="12" r="9" />,
  professional: <rect x="3.5" y="3.5" width="17" height="17" rx="2" />,
  developer: <path d="M12 3.2 21.4 20H2.6Z" strokeLinejoin="round" />,
};

function ModeShape({ mode, className = "mode-shape" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {SHAPES[mode]}
    </svg>
  );
}

export default ModeShape;
