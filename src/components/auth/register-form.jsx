"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { BLOOD_GROUPS } from "@/lib/constants";
import { DISTRICT_NAMES, getUpazilas } from "@/lib/bangladesh-data";
import { requireFields, validateEmail, validatePassword } from "@/lib/validation";
import { safeNextPath } from "@/lib/roles";
import AvatarUpload from "@/components/ui/avatar-upload";

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const upazilas = getUpazilas(district);

  // Already signed-in visitors skip the registration form.
  useEffect(() => {
    if (isPending || !session?.user) return;
    router.replace(next || "/dashboard");
  }, [isPending, session, next, router]);

  const handleDistrictChange = (event) => {
    setDistrict(event.target.value);
    setUpazila("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const missing = requireFields({
      "Full name": name,
      Email: email,
      "Blood group": bloodGroup,
      District: district,
      Upazila: upazila,
      Password: password,
      "Confirm password": confirmPassword,
    });
    if (missing) return setError(missing);

    if (!validateEmail(email)) {
      return setError("Please enter a valid email address");
    }

    const passwordError = validatePassword(password);
    if (passwordError) return setError(passwordError);

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);
    const { error: authError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      ...(avatarUrl ? { image: avatarUrl } : {}),
      bloodGroup,
      district,
      upazila,
    });
    setLoading(false);

    if (authError) {
      setError(authError.message || "We could not create your account.");
      return;
    }

    toast.success("Welcome to Life Drop! Your donor account is ready.");
    router.push(next || "/dashboard");
    router.refresh();
  };

  return (
    <div className="card w-full max-w-2xl border border-base-300 bg-base-100 shadow-xl">
      <div className="card-body gap-0 p-6 sm:p-8">
        <p className="eyebrow text-primary">Join as a donor</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Create your donor account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-base-content/65">
          Tell us a little about yourself so nearby requests can reach you.
          Every new account starts as an active donor.
        </p>

        {error && (
          <div role="alert" className="alert alert-error alert-soft mt-5 text-sm">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="register-name" className="label mb-1.5 font-medium">
                Full name
              </label>
              <input
                id="register-name"
                autoComplete="name"
                placeholder="Your full name"
                className="input input-bordered h-11 w-full"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div>
              <label htmlFor="register-email" className="label mb-1.5 font-medium">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="input input-bordered h-11 w-full"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          <div>
            <span className="label mb-1.5 font-medium">Avatar</span>
            <AvatarUpload
              name={name}
              value={avatarUrl}
              onChange={setAvatarUrl}
              disabled={loading}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="register-blood" className="label mb-1.5 font-medium">
                Blood group
              </label>
              <select
                id="register-blood"
                className="select select-bordered h-11 w-full"
                value={bloodGroup}
                onChange={(event) => setBloodGroup(event.target.value)}
              >
                <option value="">Select group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="register-district" className="label mb-1.5 font-medium">
                District
              </label>
              <select
                id="register-district"
                className="select select-bordered h-11 w-full"
                value={district}
                onChange={handleDistrictChange}
              >
                <option value="">Select district</option>
                {DISTRICT_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="register-upazila" className="label mb-1.5 font-medium">
                Upazila
              </label>
              <select
                id="register-upazila"
                className="select select-bordered h-11 w-full"
                value={upazila}
                onChange={(event) => setUpazila(event.target.value)}
                disabled={!district}
              >
                <option value="">
                  {district ? "Select upazila" : "Choose district first"}
                </option>
                {upazilas.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="register-password" className="label mb-1.5 font-medium">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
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

            <div>
              <label
                htmlFor="register-confirm"
                className="label mb-1.5 font-medium"
              >
                Confirm password
              </label>
              <input
                id="register-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat your password"
                className="input input-bordered h-11 w-full"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary h-11 w-full rounded-full text-base"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Creating account...
              </>
            ) : (
              <>
                <UserPlus className="size-4" /> Create donor account
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-base-content/65">
          Already have an account?{" "}
          <Link
            href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
            className="font-semibold text-primary hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
