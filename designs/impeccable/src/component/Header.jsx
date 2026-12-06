import { Icon } from "./icons";
import ThemePicker from "./ThemePicker";

const REPO_URL = "https://github.com/nasif-naseef/Custom-Resume-Generator";

function SaveStatus({ saved }) {
  return (
    <span
      className={saved ? "save-status" : "save-status is-error"}
      role="status"
      title={
        saved
          ? undefined
          : "Remove the photo or clear this site's data to free space."
      }
    >
      <Icon name={saved ? "check" : "alert"} />
      <span className="save-status-text">
        {saved ? "Saved in this browser" : "Not saved: browser storage is full"}
      </span>
    </span>
  );
}

function Header({ theme, saved, themeActions, onClear, onPrint, canPrint }) {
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
        <SaveStatus saved={saved} />
        <a
          className="btn btn-ghost btn-icon hide-sm"
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Source code on GitHub"
          title="Source code on GitHub"
        >
          <Icon name="github" />
        </a>
        <span className="topbar-divider" aria-hidden="true" />
        <ThemePicker theme={theme} {...themeActions} />
        <button
          type="button"
          className="btn btn-danger-ghost"
          onClick={onClear}
          aria-label="Clear all"
        >
          <Icon name="reset" />
          <span className="btn-label-sm">Clear all</span>
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onPrint}
          disabled={!canPrint}
          aria-label="Print or save as PDF"
          aria-keyshortcuts="Control+P Meta+P"
          title="Print or save as PDF (Ctrl+P / Cmd+P). Choose “Save as PDF” in the print dialog."
        >
          <Icon name="printer" />
          <span className="btn-label-sm">Print / PDF</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
