import { Icon } from "./icons";
import ThemePicker from "./ThemePicker";

const REPO_URL = "https://github.com/nasif-naseef/Custom-Resume-Generator";

function Header({ theme, onChoosePalette, onSavePalette, onFontChange, onClear, onPrint, canPrint }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          R
        </span>
        <span className="brand-name">Custom Resume Generator</span>
        <span className="brand-badge">VTTC</span>
      </div>
      <div className="topbar-actions">
        <a className="btn btn-ghost hide-sm" href={REPO_URL} target="_blank" rel="noreferrer">
          <Icon name="github" />
          GitHub
        </a>
        <span className="topbar-divider" aria-hidden="true" />
        <ThemePicker
          theme={theme}
          onChoosePalette={onChoosePalette}
          onSavePalette={onSavePalette}
          onFontChange={onFontChange}
        />
        <button type="button" className="btn btn-danger-ghost" onClick={onClear} aria-label="Clear all">
          <Icon name="reset" />
          <span className="btn-label-sm">Clear all</span>
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onPrint}
          disabled={!canPrint}
          title={canPrint ? undefined : "Add some details first"}
          aria-label="Print or save as PDF"
        >
          <Icon name="printer" />
          <span className="btn-label-sm">Print / PDF</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
