// Loading skeleton for the two catalogue segments that can never
// 404 (/all and /search): the shape of the shelf that is on its way,
// painted the moment the route is entered. Segments whose pages can
// answer notFound() deliberately get NO loading boundary — streaming
// the shell early would turn their real 404 status into a soft 200
// (see components/NavProgress.js, which covers those routes).
export default function ShelfSkeleton() {
  return (
    <div className="wrap" aria-busy="true" aria-label="Loading">
      <div className="skel skel-head" />
      <div className="skel skel-line" style={{ width: "62%" }} />
      <div className="skel skel-line" style={{ width: "48%" }} />
      <div className="skel-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <div className="skel skel-card" key={i} />
        ))}
      </div>
    </div>
  );
}
