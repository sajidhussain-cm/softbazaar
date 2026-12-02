"use client";
import { useState } from "react";

// The talk-to-us band: one form, three purposes — request a title,
// report a problem, or leave a review/note. Submissions go to the
// owner's admin Inbox (POST /api/submit); nothing is emailed and
// nothing is published from here. On detail pages the compact report
// flow lives at /report?software=<slug>, which renders this same form
// pre-set to "report" for that title.
const PURPOSES = [
  { value: "request", label: "Request a software", hint: "Tell us what is missing from the shelves and we will look for its official download." },
  { value: "report", label: "Report a problem", hint: "A broken link, a wrong detail, an outdated version — tell us and we will fix it." },
  { value: "review", label: "Leave a review", hint: "How was your experience with the store, or with a title you downloaded here?" },
];

export default function ContactBand({
  defaultType = "request",
  defaultSoftware = "",
  heading = "Can't find it? Something wrong? Tell us.",
  compact = false,
}) {
  const [type, setType] = useState(defaultType);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [software, setSoftware] = useState(defaultSoftware);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot — humans leave it empty
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [error, setError] = useState("");

  const purpose = PURPOSES.find((p) => p.value === type) || PURPOSES[0];

  async function submit(e) {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name, email, software, message, website }),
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
    <section className={compact ? "contact-band compact" : "contact-band"} aria-label="Contact SoftBazaar">
      <div className="wrap contact-inner">
        <div className="contact-copy">
          <h2>{heading}</h2>
          <p>
            This store is shelved by hand. If a title is missing, a link is
            broken or a detail is wrong, one message here is how it gets
            fixed — every note lands in the owner&apos;s inbox.
          </p>
        </div>
        {state === "done" ? (
          <div className="contact-done" role="status">
            <h3>Thank you — message received.</h3>
            <p>
              It is in the owner&apos;s inbox now. If a reply is needed, it
              will come to the email address you left.
            </p>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => { setState("idle"); setMessage(""); }}
            >
              Send another message
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={submit}>
            <div className="purpose-row" role="radiogroup" aria-label="What is this about?">
              {PURPOSES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  role="radio"
                  aria-checked={type === p.value}
                  className={type === p.value ? "purpose on" : "purpose"}
                  onClick={() => setType(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <p className="purpose-hint">{purpose.hint}</p>
            <div className="contact-fields">
              <label>
                Your name
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" />
              </label>
              <label>
                Your email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={120} autoComplete="email" />
              </label>
            </div>
            {type !== "review" || software ? (
              <label className="contact-wide">
                {type === "request" ? "Software you are looking for" : "Software this is about (if any)"}
                <input type="text" value={software} onChange={(e) => setSoftware(e.target.value)} maxLength={120} />
              </label>
            ) : null}
            <label className="contact-wide">
              Your message
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} required minLength={5} maxLength={2000} rows={4} />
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
              {state === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
