/**
 * Template remounts on every route change, so each page glides in
 * (fade + small rise) while header/footer stay put.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
