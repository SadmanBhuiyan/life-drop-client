"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Droplet, PlusCircle, RefreshCw } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getAllDonationRequests } from "@/lib/api";
import { REQUEST_STATUSES, STATUS_LABELS } from "@/lib/constants";
import RequestTable from "@/components/requests/request-table";
import Pagination from "@/components/ui/pagination";

const PAGE_SIZE = 8;

export default function AllRequests() {
  const { data: session } = authClient.useSession();
  const role = session?.user?.role || "volunteer";
  const isAdmin = role === "admin";

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getAllDonationRequests({ status, page, limit: PAGE_SIZE })
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setError("");
        if (data.page && data.totalPages && data.page > data.totalPages) {
          setPage(data.totalPages);
        }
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
  }, [status, page, reloadKey]);

  const refresh = () => {
    setLoading(true);
    setReloadKey((value) => value + 1);
  };

  const handleStatusFilter = (event) => {
    setStatus(event.target.value);
    setPage(1);
    setLoading(true);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    setLoading(true);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-primary">
            {isAdmin ? "Admin dashboard" : "Volunteer dashboard"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
            All Blood Donation Requests
          </h1>
          <p className="mt-2 max-w-2xl text-base-content/65">
            {isAdmin
              ? "View, filter, edit, delete and update the status of every donation request."
              : "View and filter all donation requests. Volunteers can update the donation status only."}
          </p>
        </div>

        <Link
          href="/dashboard/create-donation-request"
          className="btn btn-primary self-start rounded-full sm:self-auto"
        >
          <PlusCircle className="size-4" /> Create Donation Request
        </Link>
      </header>

      <section className="card border border-base-300 bg-base-100">
        <div className="card-body p-0">
          <div className="flex flex-col justify-between gap-3 border-b border-base-300 p-5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="all-requests-status"
                className="text-sm font-medium"
              >
                Filter by status
              </label>
              <select
                id="all-requests-status"
                className="select select-bordered select-sm w-44"
                value={status}
                onChange={handleStatusFilter}
                disabled={loading}
              >
                <option value="All">All statuses</option>
                {REQUEST_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {STATUS_LABELS[item]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="badge badge-outline rounded-full px-3 py-3 font-semibold">
                {total} {total === 1 ? "request" : "requests"}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm rounded-full"
                onClick={refresh}
                disabled={loading}
              >
                <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="skeleton h-14 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="p-5">
              <div className="alert alert-error alert-soft text-sm">
                <span>{error}</span>
                <button
                  type="button"
                  className="btn btn-sm rounded-full"
                  onClick={refresh}
                >
                  Try again
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Droplet className="size-7 fill-current" />
              </span>
              <p className="mt-3 font-semibold">
                {status === "All"
                  ? "No donation requests yet"
                  : `No ${STATUS_LABELS[status]?.toLowerCase()} requests found`}
              </p>
              <p className="mt-1 text-sm text-base-content/60">
                {status === "All"
                  ? "Requests created by any user will appear here."
                  : "Try another status filter to see more requests."}
              </p>
              {status !== "All" && (
                <button
                  type="button"
                  className="btn btn-outline mt-4 rounded-full"
                  onClick={() => {
                    setStatus("All");
                    setPage(1);
                    setLoading(true);
                  }}
                >
                  Show all requests
                </button>
              )}
            </div>
          ) : (
            <div className="p-5 pt-2">
              <RequestTable
                items={items}
                mode={isAdmin ? "admin" : "volunteer"}
                showRequester
                onChanged={refresh}
              />
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
