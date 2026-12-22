"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Droplet,
  MapPin,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { getPublicDonationRequests } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import StatusBadge from "@/components/ui/status-badge";

export default function PublicRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequests = () => {
    setLoading(true);
    setError("");
    getPublicDonationRequests()
      .then((data) => setRequests(data.items || []))
      .catch((loadError) =>
        setError(loadError.message || "Could not load donation requests")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;

    getPublicDonationRequests()
      .then((data) => {
        if (active) setRequests(data.items || []);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || "Could not load donation requests");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page-shell py-12 lg:py-16">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow text-primary">Open requests</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
            Blood donation requests
          </h1>
          <p className="mt-3 leading-relaxed text-base-content/65">
            These requests are currently pending. Sign in to view full details
            and respond as a donor.
          </p>
        </div>

        {!loading && !error && (
          <span className="badge badge-outline badge-lg self-start rounded-full px-4 py-3 font-semibold sm:self-auto">
            {requests.length} pending {requests.length === 1 ? "request" : "requests"}
          </span>
        )}
      </div>

      {loading && (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="card border border-base-300 bg-base-100"
            >
              <div className="card-body gap-4 p-6">
                <div className="skeleton h-7 w-24" />
                <div className="skeleton h-6 w-40" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-32" />
                <div className="skeleton mt-2 h-10 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error alert-soft mt-10 flex-col items-start gap-3 sm:flex-row sm:items-center">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-sm rounded-full"
            onClick={loadRequests}
          >
            <RefreshCw className="size-4" /> Try again
          </button>
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="card mt-10 border border-dashed border-base-300 bg-base-100">
          <div className="card-body items-center py-16 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Droplet className="size-8 fill-current" />
            </span>
            <h2 className="mt-4 text-2xl font-semibold">
              No pending requests right now
            </h2>
            <p className="max-w-md text-base-content/65">
              That is good news for the community. Check back later or create an
              account so you are ready when someone needs help.
            </p>
            <Link href="/register" className="btn btn-primary mt-4 rounded-full">
              Join as a donor
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => (
            <article
              key={request.id}
              className="card h-full border border-base-300 bg-base-100 transition-shadow hover:shadow-md"
            >
              <div className="card-body gap-4 p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-content">
                    {request.bloodGroup}
                  </span>
                  <StatusBadge status={request.status} />
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wide text-base-content/50 uppercase">
                    Recipient
                  </p>
                  <h2 className="mt-1 flex items-center gap-2 text-xl font-semibold">
                    <UserRound className="size-5 text-primary" />
                    {request.recipientName}
                  </h2>
                </div>

                <div className="space-y-2 text-sm text-base-content/70">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>
                      {request.recipientUpazila}, {request.recipientDistrict}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarDays className="size-4 shrink-0 text-primary" />
                    <span>{formatDate(request.donationDate)}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="size-4 shrink-0 text-primary" />
                    <span>{formatTime(request.donationTime)}</span>
                  </p>
                </div>

                <Link
                  href={`/donation-requests/${request.id}`}
                  className="btn btn-primary mt-auto rounded-full"
                >
                  View details <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
