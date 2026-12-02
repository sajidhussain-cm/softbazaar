"use client";
import { useState } from "react";

// Newsletter signup (POST /api/subscribe). The list is the asset: the
// address is stored for the owner, who writes about once a week when
// there are new titles worth knowing about. No mail is sent by the
// site itself, and the copy says so by omission — it promises the
// owner's letter, not an automated blast.
export default function NewsletterForm({ source = "strip" }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong — try again.");
      setState(data.alreadySubscribed ? "dupe" : "done");
    } catch (err) {
      setError(err.message);
      setState("error");
    }
  }

  if (state === "done" || state === "dupe") {
    return (
      <p className="nl-done" role="status">
        {state === "done"
          ? "You are on the list — the next letter will find you."
          : "That address is already on the list — you are covered."}
      </p>
    );
  }

  return (
    <form className={`nl-form src-${source}`} onSubmit={submit}>
      <label className="nl-label" htmlFor={`nl-email-${source}`}>
        Your email
      </label>
      <div className="nl-row">
        <input
          id={`nl-email-${source}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          maxLength={120}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Joining…" : "Join free"}
        </button>
      </div>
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
    </form>
  );
}
