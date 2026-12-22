"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Droplet,
  PlusCircle,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardOverview } from "@/lib/api";
import { formatTaka } from "@/lib/format";
import { roleLabel } from "@/lib/roles";
import { StatCard, StatusChart, TrendChart } from "@/components/dashboard/charts";
import RequestTable from "@/components/requests/request-table";
import StatusBadge from "@/components/ui/status-badge";

export default function DashboardOverview() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = () => {
    setLoading(true);
    setError("");
    return getDashboardOverview()
      .then((data) => setOverview(data))
      .catch((loadError) =>
        setError(loadError.message || "Could not load your dashboard")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;

    getDashboardOverview()
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || "Could not load your dashboard");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-10 w-72 max-w-full" />
          <div className="skeleton h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton h-28 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="skeleton h-72 w-full rounded-2xl" />
          <div className="skeleton h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="alert alert-error alert-soft flex-col items-start gap-3 sm:flex-row sm:items-center">
        <span>{error || "Could not load your dashboard"}</span>
        <button type="button" className="btn btn-sm rounded-full" onClick={loadOverview}>
          <RefreshCw className="size-4" /> Try again
        </button>
      </div>
    );
  }

  const role = overview.role || user?.role || "donor";
  const isStaff = role === "admin" || role === "volunteer";
  const recent = overview.recentRequests || [];

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-primary">{roleLabel(role)} dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
            Welcome back, {user?.name || "friend"}!
          </h1>
          <p className="mt-2 text-base-content/65">
            {isStaff
              ? "Here is what is happening across Life Drop right now."
              : "Here is a quick look at your blood donation requests."}
          </p>
        </div>

        {isStaff ? (
          <Link
            href="/dashboard/all-blood-donation-request"
            className="btn btn-primary self-start rounded-full sm:self-auto"
          >
            <Droplet className="size-4" /> View all requests
          </Link>
        ) : (
          <Link
            href="/dashboard/create-donation-request"
            className="btn btn-primary self-start rounded-full sm:self-auto"
          >
            <PlusCircle className="size-4" /> Create Donation Request
          </Link>
        )}
      </header>

      {isStaff ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={Users}
              title="Total Users (Donors)"
              value={overview.totalUsers}
              hint="Registered accounts"
              tone="primary"
            />
            <StatCard
              icon={Wallet}
              title="Total Funding"
              value={formatTaka(overview.totalFunding)}
              hint="Contributions received"
              tone="secondary"
            />
            <StatCard
              icon={Droplet}
              title="Total Blood Donation Requests"
              value={overview.totalRequests}
              hint="All requests across Life Drop"
              tone="accent"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <StatusChart counts={overview.statusCounts} />
            <TrendChart
              title="Requests in the last 7 days"
              description="Daily donation requests created"
              data={overview.daily}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <TrendChart
              title="Requests in the last 6 months"
              description="Monthly donation request trend"
              data={overview.monthly}
            />

            <section className="card h-full border border-base-300 bg-base-100">
              <div className="card-body p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">Recent requests</h2>
                    <p className="mt-0.5 text-sm text-base-content/60">
                      Latest requests from all users.
                    </p>
                  </div>
                  <Link
                    href="/dashboard/all-blood-donation-request"
                    className="btn btn-ghost btn-sm rounded-full"
                  >
                    View all <ArrowRight className="size-4" />
                  </Link>
                </div>

                {recent.length === 0 ? (
                  <p className="mt-6 text-sm text-base-content/55">
                    No donation requests yet.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-base-300">
                    {recent.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {item.recipientName}
                          </p>
                          <p className="truncate text-xs text-base-content/55">
                            {item.recipientUpazila}, {item.recipientDistrict} ·{" "}
                            {item.bloodGroup}
                          </p>
                        </div>
                        <StatusBadge status={item.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </>
      ) : (
        <>
          {recent.length > 0 && (
            <section className="card border border-base-300 bg-base-100">
              <div className="card-body p-0">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 p-5">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Your recent donation requests
                    </h2>
                    <p className="mt-0.5 text-sm text-base-content/60">
                      Your latest 3 requests.
                    </p>
                  </div>
                  <span className="badge badge-outline rounded-full px-3 py-3 font-semibold">
                    {overview.totalRequests} total
                  </span>
                </div>
                <RequestTable
                  items={recent}
                  mode="donor"
                  onChanged={loadOverview}
                />
              </div>
            </section>
          )}

          {recent.length > 0 && (
            <div>
              <Link
                href="/dashboard/my-donation-requests"
                className="btn btn-outline rounded-full"
              >
                View my all request <ArrowRight className="size-4" />
              </Link>
            </div>
          )}

          {recent.length === 0 && (
            <section className="card border border-dashed border-base-300 bg-base-100">
              <div className="card-body items-center py-12 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Droplet className="size-8 fill-current" />
                </span>
                <h2 className="mt-3 text-2xl font-semibold">
                  No donation requests yet
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-base-content/65">
                  When you create a donation request it will appear here. You
                  can create one for a patient who needs blood.
                </p>
                <Link
                  href="/dashboard/create-donation-request"
                  className="btn btn-primary mt-4 rounded-full"
                >
                  <PlusCircle className="size-4" /> Create Donation Request
                </Link>
              </div>
            </section>
          )}

          {overview.totalRequests > 0 && (
            <div className="grid gap-5 lg:grid-cols-2">
              <StatusChart
                counts={overview.statusCounts}
                title="Your requests by status"
                description="Where your donation requests stand."
              />
              <TrendChart
                title="Your requests in the last 6 months"
                description="Monthly donation request activity"
                data={overview.monthly}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
