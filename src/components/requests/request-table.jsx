"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Eye,
  Loader2,
  Pencil,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteDonationRequest,
  updateDonationStatus,
} from "@/lib/api";
import {
  REQUEST_STATUSES,
  STATUS_LABELS,
} from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";
import StatusBadge from "@/components/ui/status-badge";
import ConfirmDialog from "@/components/ui/confirm-dialog";

export default function RequestTable({
  items = [],
  mode = "donor",
  showRequester = false,
  onChanged,
}) {
  const [updatingId, setUpdatingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const refresh = async () => {
    if (onChanged) await onChanged();
  };

  const handleStatusChange = async (request, status) => {
    if (!status || status === request.status) return;

    setUpdatingId(request.id);

    try {
      const data = await updateDonationStatus(request.id, status);
      toast.success(data.message || "Donation status updated");
      await refresh();
    } catch (error) {
      toast.error(error.message || "Could not update the donation status");
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      const data = await deleteDonationRequest(deleteTarget.id);
      toast.success(data.message || "Donation request deleted");
      setDeleteTarget(null);
      await refresh();
    } catch (error) {
      toast.error(error.message || "Could not delete the donation request");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>Recipient</th>
              <th>Location</th>
              <th>Date</th>
              <th>Time</th>
              <th>Blood Group</th>
              <th>Status</th>
              <th>Donor Info</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((request) => {
              const isUpdating = updatingId === request.id;

              return (
                <tr key={request.id} className="align-top">
                  <td>
                    <p className="font-semibold">{request.recipientName}</p>
                    {showRequester && (
                      <p className="mt-0.5 text-xs text-base-content/55">
                        Requested by {request.requesterName}
                        {request.requesterEmail
                          ? ` (${request.requesterEmail})`
                          : ""}
                      </p>
                    )}
                  </td>
                  <td className="text-sm">
                    <p>{request.recipientUpazila}</p>
                    <p className="text-base-content/60">
                      {request.recipientDistrict}
                    </p>
                  </td>
                  <td className="text-sm whitespace-nowrap">
                    {formatDate(request.donationDate)}
                  </td>
                  <td className="text-sm whitespace-nowrap">
                    {formatTime(request.donationTime)}
                  </td>
                  <td>
                    <span className="badge badge-primary badge-soft font-bold">
                      {request.bloodGroup}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>
                  <td className="text-sm">
                    {request.status === "inprogress" && request.donorName ? (
                      <div>
                        <p className="font-medium">{request.donorName}</p>
                        <p className="text-xs text-base-content/55">
                          {request.donorEmail}
                        </p>
                      </div>
                    ) : (
                      <span className="text-base-content/35">—</span>
                    )}
                  </td>
                  <td>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {mode === "donor" && request.status === "inprogress" && (
                        <>
                          <button
                            type="button"
                            className="btn btn-success btn-xs rounded-full"
                            disabled={isUpdating}
                            onClick={() => handleStatusChange(request, "done")}
                          >
                            <Check className="size-3.5" /> Done
                          </button>
                          <button
                            type="button"
                            className="btn btn-error btn-outline btn-xs rounded-full"
                            disabled={isUpdating}
                            onClick={() => handleStatusChange(request, "canceled")}
                          >
                            <XCircle className="size-3.5" /> Cancel
                          </button>
                        </>
                      )}

                      {(mode === "admin" || mode === "volunteer") && (
                        <select
                          aria-label={`Update status for ${request.recipientName}`}
                          className="select select-bordered select-xs w-32"
                          value={request.status}
                          disabled={isUpdating}
                          onChange={(event) =>
                            handleStatusChange(request, event.target.value)
                          }
                        >
                          {REQUEST_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                      )}

                      {(mode === "donor" || mode === "admin") && (
                        <>
                          <Link
                            href={`/donation-requests/${request.id}`}
                            className="btn btn-ghost btn-xs rounded-full"
                          >
                            <Eye className="size-3.5" /> View
                          </Link>
                          <Link
                            href={`/dashboard/edit-donation-request/${request.id}`}
                            className="btn btn-ghost btn-xs rounded-full"
                          >
                            <Pencil className="size-3.5" /> Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs rounded-full text-error"
                            disabled={isUpdating || deleting}
                            onClick={() => setDeleteTarget(request)}
                          >
                            <Trash2 className="size-3.5" /> Delete
                          </button>
                        </>
                      )}

                      {isUpdating && (
                        <Loader2 className="size-3.5 animate-spin text-primary" />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete donation request?"
        message={`This will permanently delete the request for ${
          deleteTarget?.recipientName || "this recipient"
        }. This action cannot be undone.`}
        confirmLabel="Delete request"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </>
  );
}
