"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { requireFields, validateEmail } from "@/lib/validation";
import { safeNextPath } from "@/lib/roles";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const { data: session, isPending } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already signed-in visitors skip the login form.
  useEffect(() => {
    if (isPending || !session?.user) return;
    router.replace(next || "/dashboard");
  }, [isPending, session, next, router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const missing = requireFields({ Email: email, Password: password });
    if (missing) return setError(missing);

    if (!validateEmail(email)) {
      return setError("Please enter a valid email address");
    }

    setLoading(true);
    const { error: authError } = await authClient.signIn.email({
      email: email.trim(),
      password,
      rememberMe: true,
    });
    setLoading(false);

    if (authError) {
      setError(
        authError.message ||
          "We could not sign you in. Please check your email and password."
      );
      return;
    }

    toast.success("Welcome back to Life Drop!");
    router.push(next || "/dashboard");
    router.refresh();
  };

  return (
    <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-xl">
      <div className="card-body gap-0 p-6 sm:p-8">
        <p className="eyebrow text-primary">Welcome back</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Login to Life Drop
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-base-content/65">
          Sign in to respond to blood requests, manage your donations and view
          funding.
        </p>

        {error && (
          <div role="alert" className="alert alert-error alert-soft mt-5 text-sm">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="label mb-1.5 font-medium">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="input input-bordered h-11 w-full"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="login-password" className="label mb-1.5 font-medium">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                className="input input-bordered h-11 w-full pr-11"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-base-content/55 hover:text-base-content"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary h-11 w-full rounded-full text-base"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Signing in...
              </>
            ) : (
              <>
                <LogIn className="size-4" /> Login
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-base-content/65">
          New to Life Drop?{" "}
          <Link
            href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
