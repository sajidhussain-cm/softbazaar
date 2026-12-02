import ReviewsQueue from "../../../components/admin/ReviewsQueue";
import { getCatalog } from "../../../lib/software";

export default async function AdminReviewsPage() {
  const catalog = await getCatalog();
  const names = Object.fromEntries(catalog.map((e) => [e.slug, e.name]));
  return (
    <>
      <h1>Reviews</h1>
      <p className="admin-sub">
        Visitor reviews of individual titles. Only approved reviews appear
        on the store, with their star average — rejected ones stay hidden.
      </p>
      <ReviewsQueue names={names} />
    </>
  );
}
