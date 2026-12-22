"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Droplet,
  HeartPulse,
  Hospital,
  Loader2,
  Mail,
  MapPin,
  PhoneCall,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { donateToRequest, getDonationRequest } from "@/lib/api";
import { formatDate, formatDateTime, formatTime } from "@/lib/format";
import StatusBadge from "@/components/ui/status-badge";

function DetailItem({ icon: Icon, label, children }) {
  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-base-content/50 uppercase">
        {Icon && <Icon className="size-3.5 text-primary" />}
        {label}
      </p>
      <div className="mt-1.5 text-sm font-medium break-words">{children}</div>
    </div>
  );
}

export default function RequestDetails({ id }) {
  const { data: session } = authClient.useSession();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [donating, setDonating] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadRequest = () => {
    setLoading(true);
    setError("");
    getDonationRequest(id)
      .then((data) => setRequest(data.request))
      .catch((loadError) =>
        setError(loadError.message || "Could not load this donation request")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;

    getDonationRequest(id)
      .then((data) => {
        if (active) setRequest(data.request);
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
  }, [id]);

  const closeModal = () => {
    if (donating) return;
    setModalOpen(false);
    setActionError("");
  };

  const handleDonate = async () => {
    if (!request) return;
    setDonating(true);
    setActionError("");

    try {
      const data = await donateToRequest(request.id);
      setRequest(data.request);
      setModalOpen(false);
      toast.success(data.message || "Thank you! The request is now in progress.");
    } catch (donateError) {
      setActionError(
        donateError.message || "Could not confirm your donation right now"
      );
    } finally {
      setDonating(false);
    }
  };

  if (loading) {
    return (
      <section className="page-shell py-12 lg:py-16">
        <div className="skeleton h-5 w-40" />
        <div className="mt-6 card border border-base-300 bg-base-100">
          <div className="card-body gap-5 p-6 sm:p-8">
            <div className="skeleton h-10 w-2/3" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="skeleton h-24 w-full rounded-2xl" />
              ))}
            </div>
            <div className="skeleton h-28 w-full rounded-2xl" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !request) {
    return (
      <section className="page-shell py-12 lg:py-16">
        <Link
          href="/donation-requests"
          className="btn btn-ghost btn-sm rounded-full"
        >
          <ArrowLeft className="size-4" /> Back to requests
        </Link>
        <div className="alert alert-error alert-soft mt-6 flex-col items-start gap-3 sm:flex-row sm:items-center">
          <span>{error || "Donation request not found"}</span>
          <button
            type="button"
            className="btn btn-sm rounded-full"
            onClick={loadRequest}
          >
            <RefreshCw className="size-4" /> Try again
          </button>
        </div>
      </section>
    );
  }

  const user = session?.user;

  return (
    <section className="page-shell py-12 lg:py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/donation-requests"
          className="btn btn-ghost btn-sm rounded-full"
        >
          <ArrowLeft className="size-4" /> Back to requests
        </Link>
        <StatusBadge status={request.status} />
      </div>

      <div className="card mt-6 border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body gap-6 p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-base-300 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="eyebrow text-primary">Donation request</p>
              <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
                Help {request.recipientName}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-base-content/65">
                <MapPin className="size-4 text-primary" />
                {request.recipientUpazila}, {request.recipientDistrict}
              </p>
            </div>

            <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-3xl bg-primary text-primary-content">
              <Droplet className="size-5 fill-current" />
              <span className="mt-0.5 text-xl font-bold">{request.bloodGroup}</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem icon={UserRound} label="Requester name">
              {request.requesterName || "—"}
            </DetailItem>
            <DetailItem icon={Mail} label="Requester email">
              {request.requesterEmail || "—"}
            </DetailItem>
            <DetailItem icon={PhoneCall} label="Recipient name">
              {request.recipientName}
            </DetailItem>
            <DetailItem icon={MapPin} label="Recipient district">
              {request.recipientDistrict}
            </DetailItem>
            <DetailItem icon={MapPin} label="Recipient upazila">
              {request.recipientUpazila}
            </DetailItem>
            <DetailItem icon={Hospital} label="Hospital">
              {request.hospitalName}
            </DetailItem>
            <DetailItem icon={MapPin} label="Full address">
              {request.fullAddress}
            </DetailItem>
            <DetailItem icon={CalendarDays} label="Donation date">
              {formatDate(request.donationDate)}
            </DetailItem>
            <DetailItem icon={Clock} label="Donation time">
              {formatTime(request.donationTime)}
            </DetailItem>
            <DetailItem icon={Droplet} label="Blood group">
              {request.bloodGroup}
            </DetailItem>
            <DetailItem icon={Clock} label="Requested on">
              {formatDateTime(request.createdAt)}
            </DetailItem>
          </div>

          <div className="rounded-2xl border border-base-300 bg-base-200/50 p-5">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-base-content/55 uppercase">
              <HeartPulse className="size-4 text-primary" /> Request message
            </p>
            <p className="mt-2 leading-relaxed whitespace-pre-line text-base-content/80">
              {request.message}
            </p>
          </div>

          {request.status === "pending" && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/15 bg-accent/40 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-semibold">Can you donate?</h2>
                <p className="mt-1 text-sm text-base-content/65">
                  Confirm below and the request will move to in progress with
                  your donor details.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary rounded-full"
                onClick={() => {
                  setActionError("");
                  setModalOpen(true);
                }}
              >
                <HeartPulse className="size-4" /> Donate
              </button>
            </div>
          )}

          {request.status === "inprogress" && (
            <div className="rounded-2xl border border-info/20 bg-info/10 p-5">
              <h2 className="text-lg font-semibold">This donation is in progress</h2>
              {request.donorName ? (
                <p className="mt-2 text-sm text-base-content/70">
                  Donor: <strong>{request.donorName}</strong> ({request.donorEmail})
                </p>
              ) : (
                <p className="mt-2 text-sm text-base-content/70">
                  A donor has stepped in for this request.
                </p>
              )}
            </div>
          )}

          {(request.status === "done" || request.status === "canceled") && (
            <div className="rounded-2xl border border-base-300 bg-base-200/60 p-5 text-sm text-base-content/70">
              This request is marked as{" "}
              <strong className="capitalize">{request.status}</strong> and is no
              longer accepting donors.
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box max-w-md rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold">Confirm your donation</h3>
                <p className="mt-1 text-sm text-base-content/65">
                  You are responding to {request.recipientName}&apos;s request.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-circle btn-sm"
                aria-label="Close donate dialog"
                onClick={closeModal}
                disabled={donating}
              >
                <X className="size-4" />
              </button>
            </div>

            {actionError && (
              <div role="alert" className="alert alert-error alert-soft mt-4 text-sm">
                <span>{actionError}</span>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="donor-name" className="label mb-1.5 font-medium">
                  Donor name
                </label>
                <input
                  id="donor-name"
                  type="text"
                  readOnly
                  value={user?.name || ""}
                  placeholder="Loading your name..."
                  className="input input-bordered w-full bg-base-200"
                />
              </div>
              <div>
                <label htmlFor="donor-email" className="label mb-1.5 font-medium">
                  Donor email
                </label>
                <input
                  id="donor-email"
                  type="email"
                  readOnly
                  value={user?.email || ""}
                  placeholder="Loading your email..."
                  className="input input-bordered w-full bg-base-200"
                />
              </div>
            </div>

            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost rounded-full"
                onClick={closeModal}
                disabled={donating}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary rounded-full"
                onClick={handleDonate}
                disabled={donating || !user}
              >
                {donating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Confirming...
                  </>
                ) : (
                  "Confirm donation"
                )}
              </button>
            </div>
          </div>
          <button
            type="button"
            className="modal-backdrop"
            aria-label="Close donate dialog"
            onClick={closeModal}
            disabled={donating}
          />
        </div>
      )}
    </section>
  );
}
