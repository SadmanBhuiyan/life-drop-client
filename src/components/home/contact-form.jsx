"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { sendContactMessage } from "@/lib/api";
import { requireFields, validateEmail } from "@/lib/validation";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const missing = requireFields({
      Name: name,
      Email: email,
      Message: message,
    });
    if (missing) return setError(missing);

    if (!validateEmail(email)) {
      return setError("Please enter a valid email address");
    }

    setLoading(true);

    try {
      const data = await sendContactMessage({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      toast.success(data.message || "Your message has been sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch (sendError) {
      setError(sendError.message || "Could not send your message right now");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="card border border-base-300 bg-base-100 shadow-sm"
      noValidate
    >
      <div className="card-body gap-4 p-5 sm:p-6">
        <div>
          <h3 className="text-xl font-semibold">Send us a message</h3>
          <p className="mt-1 text-sm text-base-content/60">
            We usually reply within one working day.
          </p>
        </div>

        {error && (
          <div role="alert" className="alert alert-error alert-soft text-sm">
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="label mb-1.5 font-medium">
              Your name
            </label>
            <input
              id="contact-name"
              type="text"
              placeholder="Full name"
              className="input input-bordered h-11 w-full"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="label mb-1.5 font-medium">
              Email address
            </label>
            <input
              id="contact-email"
              type="email"
              placeholder="you@example.com"
              className="input input-bordered h-11 w-full"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="label mb-1.5 font-medium">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            placeholder="How can we help you?"
            className="textarea textarea-bordered w-full"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary w-full rounded-full sm:w-auto sm:self-start"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Sending...
            </>
          ) : (
            <>
              <Send className="size-4" /> Send message
            </>
          )}
        </button>
      </div>
    </form>
  );
}
