"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  HandHeart,
  Loader2,
  RefreshCw,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createPaymentCheckout,
  getFunds,
  getServerMeta,
  giveFund,
  verifyStripePayment,
} from "@/lib/api";
import { formatDateTime, formatTaka } from "@/lib/format";

const QUICK_AMOUNTS = [100, 500, 1000, 2000];

export default function FundingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const handledPaymentRef = useRef(false);

  const [funds, setFunds] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [gatewayMode, setGatewayMode] = useState("manual");
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadFunds = () => {
    setLoading(true);
    setError("");
    setReloadKey((value) => value + 1);
  };

  useEffect(() => {
    let active = true;

    getFunds()
      .then((data) => {
        if (!active) return;
        setFunds(data.funds || []);
        setTotal(data.total || 0);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || "Could not load funding records");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let active = true;

    getServerMeta()
      .then((data) => {
        if (active) setGatewayMode(data.paymentGateway || "manual");
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Handles the redirect back from Stripe or SSLCommerz.
  useEffect(() => {
    const payment = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    if (!payment || handledPaymentRef.current) return;
    handledPaymentRef.current = true;

    let active = true;

    const finish = async () => {
      try {
        if (payment === "success") {
          if (sessionId) {
            const data = await verifyStripePayment(sessionId);
            if (active) {
              toast.success(
                data.message || "Thank you for supporting Life Drop!"
              );
            }
          } else if (active) {
            toast.success("Thank you for supporting Life Drop!");
          }

          if (active) {
            setLoading(true);
            setReloadKey((value) => value + 1);
          }
        } else if (payment === "cancel") {
          if (active) toast.error("Payment was canceled.");
        } else {
          if (active) toast.error("Payment could not be completed.");
        }
      } catch (verifyError) {
        if (active) {
          toast.error(verifyError.message || "Could not verify the payment");
        }
      } finally {
        if (active) router.replace("/funding");
      }
    };

    finish();

    return () => {
      active = false;
    };
  }, [searchParams, router]);

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setActionError("");
  };

  const handleGiveFund = async (event) => {
    event.preventDefault();
    setActionError("");

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setActionError("Please enter a valid amount of at least 1");
      return;
    }

    setSubmitting(true);

    try {
      const checkout = await createPaymentCheckout(numericAmount);

      if (checkout.url) {
        toast.message("Redirecting to the secure payment page...");
        window.location.assign(checkout.url);
        return;
      }

      const data = await giveFund(numericAmount);
      const fund = data.fund;
      setFunds((current) => [fund, ...current]);
      setTotal((current) => current + Number(fund.amount || 0));
      toast.success(data.message || "Thank you for supporting Life Drop!");
      setAmount("");
      setModalOpen(false);
    } catch (fundError) {
      setActionError(fundError.message || "Could not record your funding right now");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-shell py-12 lg:py-16">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow text-primary">Support the mission</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Funding</h1>
          <p className="mt-3 leading-relaxed text-base-content/65">
            Every contribution helps Life Drop keep blood donation requests
            running for patients and donors across the country.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary rounded-full self-start sm:self-auto"
          onClick={() => {
            setActionError("");
            setModalOpen(true);
          }}
        >
          <HandHeart className="size-4" /> Give fund
        </button>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="card border border-primary/15 bg-accent/45">
          <div className="card-body flex-row items-center gap-4 p-6">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-content">
              <Wallet className="size-6" />
            </span>
            <div>
              <p className="text-sm text-base-content/60">Total funds received</p>
              <p className="text-3xl font-bold">{formatTaka(total)}</p>
            </div>
          </div>
        </div>

        <div className="card border border-base-300 bg-base-100">
          <div className="card-body flex-row items-center gap-4 p-6">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
              <HandHeart className="size-6" />
            </span>
            <div>
              <p className="text-sm text-base-content/60">Contributions</p>
              <p className="text-3xl font-bold">{funds.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-6 border border-base-300 bg-base-100">
        <div className="card-body p-0">
          <div className="flex items-center justify-between gap-3 border-b border-base-300 p-5">
            <h2 className="text-xl font-semibold">Funding history</h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm rounded-full"
              onClick={loadFunds}
              disabled={loading}
            >
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="skeleton h-12 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="p-5">
              <div className="alert alert-error alert-soft text-sm">
                <span>{error}</span>
                <button
                  type="button"
                  className="btn btn-sm rounded-full"
                  onClick={loadFunds}
                >
                  Try again
                </button>
              </div>
            </div>
          ) : funds.length === 0 ? (
            <div className="p-10 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <HandHeart className="size-7" />
              </span>
              <p className="mt-3 font-semibold">No funding records yet</p>
              <p className="mt-1 text-sm text-base-content/60">
                Be the first to support Life Drop by pressing the Give fund
                button above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th className="w-12">#</th>
                    <th>User name</th>
                    <th>Amount</th>
                    <th>Funding date</th>
                  </tr>
                </thead>
                <tbody>
                  {funds.map((fund, index) => (
                    <tr key={fund.id} className="hover:bg-base-200/50">
                      <td className="text-base-content/50">{index + 1}</td>
                      <td>
                        <p className="font-semibold">{fund.userName || "Life Drop supporter"}</p>
                        <p className="text-xs text-base-content/50">
                          {fund.userEmail}
                        </p>
                      </td>
                      <td className="font-semibold text-primary">
                        {formatTaka(fund.amount)}
                      </td>
                      <td className="text-sm text-base-content/65">
                        {formatDateTime(fund.date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box max-w-md rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold">Give fund</h3>
                <p className="mt-1 text-sm text-base-content/65">
                  Your contribution will be added to the Life Drop funding
                  history.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-circle btn-sm"
                aria-label="Close give fund dialog"
                onClick={closeModal}
                disabled={submitting}
              >
                <X className="size-4" />
              </button>
            </div>

            {actionError && (
              <div role="alert" className="alert alert-error alert-soft mt-4 text-sm">
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleGiveFund} className="mt-5 space-y-4">
              <div>
                <label htmlFor="fund-amount" className="label mb-1.5 font-medium">
                  Amount (BDT)
                </label>
                <input
                  id="fund-amount"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 500"
                  className="input input-bordered h-11 w-full"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="btn btn-outline btn-sm rounded-full"
                    onClick={() => setAmount(String(value))}
                    disabled={submitting}
                  >
                    ৳{value}
                  </button>
                ))}
              </div>

              <p className="rounded-2xl bg-base-200/70 p-3 text-xs leading-relaxed text-base-content/60">
                {gatewayMode === "stripe" || gatewayMode === "sslcommerz"
                  ? `You will be redirected to the secure ${gatewayMode === "stripe" ? "Stripe" : "SSLCommerz"} payment page to complete your contribution.`
                  : "No online payment gateway is configured yet. Your contribution will be recorded directly. Add Stripe or SSLCommerz keys to the server environment to enable secure online checkout."}
              </p>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost rounded-full"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary rounded-full"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <HandHeart className="size-4" /> Confirm funding
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
          <button
            type="button"
            className="modal-backdrop"
            aria-label="Close give fund dialog"
            onClick={closeModal}
            disabled={submitting}
          />
        </div>
      )}
    </section>
  );
}
