"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDonationRequest } from "@/lib/api";
import RequestForm from "@/components/requests/request-form";

export default function EditRequestView({ id }) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getDonationRequest(id)
      .then((data) => {
        if (active) {
          setRequest(data.request);
          setError("");
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || "Could not load this donation request");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const retry = () => {
    setLoading(true);
    setError("");
    setReloadKey((value) => value + 1);
  };

  const isOwner = Boolean(
    request && user && request.requesterId === user.id
  );
  const isAdmin = user?.role === "admin";
  const canEdit = Boolean(request && user && (isOwner || isAdmin));

  if (loading || isPending) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton h-10 w-72" />
        <div className="skeleton h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="alert alert-error alert-soft flex-col items-start gap-3 sm:flex-row sm:items-center">
          <span>{error || "Donation request not found"}</span>
          <button type="button" className="btn btn-sm rounded-full" onClick={retry}>
            <RefreshCw className="size-4" /> Try again
          </button>
        </div>
      </div>
    );
  }

  if (!canEdit) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="alert alert-warning alert-soft">
          <span>You do not have permission to edit this donation request.</span>
        </div>
        <Link href="/dashboard" className="btn btn-outline mt-4 rounded-full">
          <ArrowLeft className="size-4" /> Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/dashboard" className="btn btn-ghost btn-sm rounded-full">
          <ArrowLeft className="size-4" /> Back to dashboard
        </Link>
        <p className="eyebrow mt-4 text-primary">Update request</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
          Edit Donation Request
        </h1>
        <p className="mt-2 max-w-2xl text-base-content/65">
          Update the recipient details below and save your changes. The
          requester name and email stay unchanged.
        </p>
      </div>

      <RequestForm
        mode="edit"
        requestId={request.id}
        initialRequest={request}
      />
    </div>
  );
}
