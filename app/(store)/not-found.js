import NotFoundContent from "../../components/NotFoundContent";

export const metadata = { title: "Page not found" };

// Store-route 404 (a software/category/guide address that does not
// exist): renders inside the store shell — header, chip rail and
// footer come from the group layout.
export default function StoreNotFound() {
  return <NotFoundContent />;
}
