import { Icon } from "./icons";
import ThemePicker from "./ThemePicker";

const REPO_URL = "https://github.com/nasif-naseef/Custom-Resume-Generator";

function SaveStatus({ saved }) {
  return (
    <span className={saved ? "save-status" : "save-status is-error"} role="status">
      <Icon name={saved ? "check" : "alert"} />
      <span className="save-status-text">{saved ? "Saved in this browser" : "Not saved: storage is full"}</span>
    </span>
  );
}

// The masthead: the wordmark on the left, the actions as ruled cells that
// share the bar's rules on the right, Print as the one ink cell.
function Header({ theme, saved, themeActions, onClear, onPrint, canPrint }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-name">Custom Resume Generator</span>
        <span className="brand-badge">VTTC</span>
      </div>
      <div className="topbar-actions">
        <SaveStatus saved={saved} />
        <a
          className="bar-cell bar-icon hide-sm"
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Source code on GitHub"
          title="Source code on GitHub"
        >
          <Icon name="github" />
        </a>
        <ThemePicker theme={theme} {...themeActions} />
        <button type="button" className="bar-cell bar-danger" onClick={onClear} aria-label="Clear all">
          <Icon name="reset" />
          <span className="btn-label-sm">Clear all</span>
        </button>
        <button
          type="button"
          className="bar-cell bar-primary"
          onClick={onPrint}
          disabled={!canPrint}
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
