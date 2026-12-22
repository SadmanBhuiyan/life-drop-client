import { Suspense } from "react";
import RegisterForm from "@/components/auth/register-form";

export const metadata = {
  title: "Register",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="card w-full max-w-2xl border border-base-300 bg-base-100 shadow-xl">
          <div className="card-body gap-4 p-6 sm:p-8">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-9 w-72" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="skeleton h-11 w-full" />
              <div className="skeleton h-11 w-full" />
            </div>
            <div className="skeleton h-16 w-full" />
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="skeleton h-11 w-full" />
              <div className="skeleton h-11 w-full" />
              <div className="skeleton h-11 w-full" />
            </div>
            <div className="skeleton h-11 w-full rounded-full" />
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
