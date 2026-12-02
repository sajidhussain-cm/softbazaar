"use client";
import { useState } from "react";

// Per-software reviews: the approved list + average arrive as props
// from the server; this client piece is the write-a-review form. New
// reviews are stored as PENDING (POST /api/review) and only appear on
// the page after the owner approves them in /admin/reviews — the form
// says exactly that, so nobody expects instant publication.
export function Stars({ value, size = "md" }) {
  return (
    <span className={`stars stars-${size}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? "star on" : "star"} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}

export default function ReviewSection({ slug, softwareName, reviews, average }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!rating) {
      setError("Pick a star rating first.");
      setState("error");
      return;
    }
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, rating, name, comment, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong — try again.");
      setState("done");
    } catch (err) {
      setError(err.message);
      setState("error");
    }
  }

  return (
    <section className="reviews" aria-label={`Reviews of ${softwareName}`}>
      <div className="shelf-head">
        <h2>Reviews</h2>
        {reviews.length ? (
          <span className="count">
            <Stars value={average} /> {average.toFixed(1)} · {reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"}
          </span>
        ) : (
          <span className="count">No reviews yet</span>
        )}
      </div>

      {reviews.length ? (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="review-item">
              <div className="review-meta">
                <Stars value={r.rating} size="sm" />
                <strong>{r.name}</strong>
                <span className="review-date">
                  {new Date(r.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
              <p>{r.comment}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="reviews-empty">
          Nobody has reviewed {softwareName} yet. If you use it, your words
          will help the next visitor decide.
        </p>
      )}

      {state === "done" ? (
        <div className="review-done" role="status">
          <h3>Thank you — your review is with the owner.</h3>
          <p>
            Reviews are checked by hand before they appear, so yours will
            show here once it has been approved. Nothing is published
            unmoderated.
          </p>
        </div>
      ) : (
        <form className="review-form" onSubmit={submit}>
          <h3>Review {softwareName}</h3>
          <div className="star-pick" role="radiogroup" aria-label="Your star rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n === 1 ? "" : "s"}`}
                className={(hover || rating) >= n ? "star-pick-btn on" : "star-pick-btn"}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(n)}
              >
                ★
              </button>
            ))}
            <span className="star-pick-note">{rating ? `${rating} of 5` : "Tap to rate"}</span>
          </div>
          <div className="contact-fields">
            <label>
              Your name
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} autoComplete="name" />
            </label>
          </div>
          <label className="contact-wide">
            Your review
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} required minLength={3} maxLength={1000} rows={3} />
          </label>
          <input
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hp-field"
          />
          {state === "error" ? <p className="form-error" role="alert">{error}</p> : null}
          <button type="submit" className="contact-submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Send review for approval"}
          </button>
        </form>
      )}
    </section>
  );
}
