import { headers } from "next/headers";
import Link from "next/link";
import "./admin.css";
import LogoutButton from "../../components/admin/LogoutButton";
import { isDefaultPasswordInUse } from "../../lib/admin-auth";
import { getSettings } from "../../lib/settings";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

// Console shell: deep-slate rail, glass content. The login page renders bare.
export default async function AdminLayout({ children }) {
  const pathname = headers().get("x-pathname") || "";
  if (pathname === "/admin/login") return children;

  const settings = await getSettings();
  const nav = [
    { href: "/admin", label: "Dashboard", on: pathname === "/admin" },
    { href: "/admin/software", label: "Software", on: pathname.startsWith("/admin/software") },
    { href: "/admin/settings", label: "Site settings", on: pathname.startsWith("/admin/settings") },
  ];
  return (
    <div className="admin-shell">
      <aside className="admin-rail">
        <div className="rail-brand">
          <span className="brand-tile">
            <img src="/brand-mark.png" alt="" width={27} height={27} />
          </span>
          <span className="brand-name">{settings.siteName}</span>
        </div>
        <nav aria-label="Admin">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={n.on ? "on" : ""}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="rail-foot">
          <Link href="/">View the store →</Link>
          <LogoutButton />
        </div>
      </aside>
      <div className="admin-main">
        {isDefaultPasswordInUse() ? (
          <div className="warn">
            The panel is using the default password (<code>softbazaar-admin</code>).
            Set the <code>ADMIN_PASSWORD</code> environment variable in the
            hosting dashboard to your own before sharing this site publicly.
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}
