import { REQUEST_STATUSES, STATUS_LABELS } from "@/lib/constants";

const TONES = {
  primary: "bg-primary text-primary-content",
  secondary: "bg-secondary text-secondary-content",
  accent: "bg-accent text-accent-content",
};

const STATUS_BAR_CLASSES = {
  pending: "bg-warning",
  inprogress: "bg-info",
  done: "bg-success",
  canceled: "bg-error",
};

export function StatCard({ icon: Icon, title, value, hint, tone = "primary" }) {
  return (
    <article className="card h-full border border-base-300 bg-base-100">
      <div className="card-body flex-row items-center gap-4 p-5 sm:p-6">
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
            TONES[tone] || TONES.primary
          }`}
        >
          <Icon className="size-6" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-base-content/60">{title}</p>
          <p className="mt-0.5 text-2xl font-bold break-words sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-0.5 text-xs text-base-content/50">{hint}</p>}
        </div>
      </div>
    </article>
  );
}

export function StatusChart({
  counts = {},
  title = "Requests by status",
  description = "A quick breakdown of where requests stand right now.",
}) {
  const total = REQUEST_STATUSES.reduce(
    (sum, status) => sum + Number(counts[status] || 0),
    0
  );

  return (
    <section className="card h-full border border-base-300 bg-base-100">
      <div className="card-body p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-0.5 text-sm text-base-content/60">{description}</p>
          </div>
          <span className="badge badge-outline rounded-full px-3 py-3 font-semibold">
            {total} total
          </span>
        </div>

        <div className="mt-5 space-y-4">
          {REQUEST_STATUSES.map((status) => {
            const count = Number(counts[status] || 0);
            const percentage = total ? Math.round((count / total) * 100) : 0;

            return (
              <div key={status}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{STATUS_LABELS[status]}</span>
                  <span className="text-base-content/60">
                    {count} {count === 1 ? "request" : "requests"} · {percentage}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-base-200">
                  <div
                    className={`h-full rounded-full transition-all ${STATUS_BAR_CLASSES[status]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function TrendChart({
  title,
  description,
  data = [],
}) {
  const max = Math.max(...data.map((item) => Number(item.count || 0)), 1);

  return (
    <section className="card h-full border border-base-300 bg-base-100">
      <div className="card-body p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-base-content/60">{description}</p>
          )}
        </div>

        <div className="mt-5 flex items-end gap-2 sm:gap-3">
          {data.map((item) => {
            const count = Number(item.count || 0);
            const percentage = count
              ? Math.max((count / max) * 100, 6)
              : 0;

            return (
              <div
                key={item.key || item.label}
                className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
              >
                <span className="text-[11px] font-semibold text-base-content/60">
                  {count}
                </span>
                <div className="flex h-28 w-full items-end rounded-lg bg-base-200/70">
                  <div
                    className="w-full rounded-t-lg bg-primary/80 transition-all"
                    style={{ height: `${percentage}%` }}
                    title={`${item.label}: ${count} ${count === 1 ? "request" : "requests"}`}
                  />
                </div>
                <span className="w-full truncate text-center text-[11px] text-base-content/55">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
