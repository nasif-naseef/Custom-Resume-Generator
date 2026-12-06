const REPO_URL = "https://github.com/nasif-naseef/Custom-Resume-Generator";

function Header() {
  return (
    <header className="header">
      <h2>VTTC</h2>
      <h1>
        📄<span>Custom Resume Generator </span>
      </h1>
      <div className="right">
        <a href={REPO_URL}>Contribute</a>
        <a href={REPO_URL}>Give us star</a>
      </div>
    </header>
  );
}

export default Header;
