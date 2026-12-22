import { Suspense } from "react";
import FundingPage from "@/components/funding/funding-page";

export const metadata = {
  title: "Funding",
  description: "Support Life Drop and view funding history.",
};

export default function FundingRoutePage() {
  return (
    <Suspense
      fallback={
        <section className="page-shell py-12 lg:py-16">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton mt-3 h-10 w-56" />
          <div className="skeleton mt-3 h-4 w-96 max-w-full" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="skeleton h-28 w-full rounded-2xl" />
            <div className="skeleton h-28 w-full rounded-2xl" />
          </div>
          <div className="skeleton mt-6 h-72 w-full rounded-2xl" />
        </section>
      }
    >
      <FundingPage />
    </Suspense>
  );
}
