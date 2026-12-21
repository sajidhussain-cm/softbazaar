"use client";
export default function LogoutButton() {
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/sb-desk-7f3k9x2/login";
  }
  return (
    <button type="button" onClick={logout}>
      Sign out
    </button>
  );
}
