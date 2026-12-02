// Shared session check for the admin API routes (same signed-cookie
// scheme as the software/settings routes).
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidSessionToken } from "./admin-auth";

export async function isAdmin() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  return isValidSessionToken(token);
}
