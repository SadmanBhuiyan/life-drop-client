import { Suspense } from "react";
import LoginForm from "@/components/auth/login-form";

export const metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-xl">
          <div className="card-body gap-4 p-6 sm:p-8">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-9 w-56" />
            <div className="skeleton h-11 w-full" />
            <div className="skeleton h-11 w-full" />
            <div className="skeleton h-11 w-full rounded-full" />
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
