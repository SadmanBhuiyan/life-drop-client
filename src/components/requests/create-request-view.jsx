import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import RequestForm from "@/components/requests/request-form";

export default function CreateRequestView() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/dashboard" className="btn btn-ghost btn-sm rounded-full">
          <ArrowLeft className="size-4" /> Back to dashboard
        </Link>
        <p className="eyebrow mt-4 text-primary">New request</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
          Create Donation Request
        </h1>
        <p className="mt-2 max-w-2xl text-base-content/65">
          Share the patient&apos;s details so nearby donors can respond. Your
          name and email are filled in automatically.
        </p>
      </div>

      <RequestForm mode="create" />
    </div>
  );
}
