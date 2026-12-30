// The @modal slot is empty on every page; only a click on a /login link fills it (see (.)login).
// A full page load of /login skips this layout and shows the standalone page instead.
export default function NoModal() {
  return null;
}
