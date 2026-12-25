import Link from "next/link";

/** Visible breadcrumb trail (SXO: clear location + internal linking). Pair with breadcrumbSchema(). */
export default function Breadcrumbs({ items }: { items: Array<{ name: string; path: string }> }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm muted mb-6">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.path} className="flex items-center gap-1.5">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {i === items.length - 1 ? (
              <span aria-current="page" className="font-medium">{item.name}</span>
            ) : (
              <Link href={item.path} className="link">{item.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
