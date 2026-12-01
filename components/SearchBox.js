export default function SearchBox({ autoFocus = false, defaultValue = "" }) {
  return (
    <form className="search-box" action="/search" method="get" role="search">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.8-3.8" />
      </svg>
      <input
        type="search"
        name="q"
        placeholder="Search software — try “Excel” or “photo editor”"
        aria-label="Search software"
        autoFocus={autoFocus}
        defaultValue={defaultValue}
      />
      <button type="submit">Search</button>
    </form>
  );
}
