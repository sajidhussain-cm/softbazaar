import { headers } from "next/headers";
import Link from "next/link";
import "./admin.css";
import LogoutButton from "../../components/admin/LogoutButton";
import { isAdminPasswordConfigured } from "../../lib/admin-auth";
import { getSettings } from "../../lib/settings";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

// Console shell: ink left rail, white content. The login page renders bare.
export default async function AdminLayout({ children }) {
  const pathname = headers().get("x-pathname") || "";
  if (pathname === "/admin/login") return children;

  const settings = await getSettings();
  const nav = [
    { href: "/admin", label: "Dashboard", on: pathname === "/admin" },
    { href: "/admin/software", label: "Software", on: pathname.startsWith("/admin/software") },
    { href: "/admin/inbox", label: "Inbox", on: pathname.startsWith("/admin/inbox") },
    { href: "/admin/reviews", label: "Reviews", on: pathname.startsWith("/admin/reviews") },
    { href: "/admin/subscribers", label: "Subscribers", on: pathname.startsWith("/admin/subscribers") },
    { href: "/admin/settings", label: "Site settings", on: pathname.startsWith("/admin/settings") },
  ];
  return (
    <div className="admin-shell">
      <aside className="admin-rail">
        <div className="rail-brand">
          <img className="brand-mark" src="/brand-mark.png" alt="" width={38} height={38} />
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
        {!isAdminPasswordConfigured() ? (
          <div className="warn">
            Admin login is disabled because <code>ADMIN_PASSWORD</code> is not
            set. Set it in the hosting dashboard and redeploy to sign in.
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}
