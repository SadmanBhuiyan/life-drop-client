"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  createDonationRequest,
  updateDonationRequest,
} from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/constants";
import { DISTRICT_NAMES, getUpazilas } from "@/lib/bangladesh-data";
import { requireFields } from "@/lib/validation";

export default function RequestForm({
  mode = "create",
  requestId = null,
  initialRequest = null,
}) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const isEdit = mode === "edit";

  const [recipientName, setRecipientName] = useState(
    initialRequest?.recipientName || ""
  );
  const [recipientDistrict, setRecipientDistrict] = useState(
    initialRequest?.recipientDistrict || ""
  );
  const [recipientUpazila, setRecipientUpazila] = useState(
    initialRequest?.recipientUpazila || ""
  );
  const [hospitalName, setHospitalName] = useState(
    initialRequest?.hospitalName || ""
  );
  const [fullAddress, setFullAddress] = useState(
    initialRequest?.fullAddress || ""
  );
  const [bloodGroup, setBloodGroup] = useState(
    initialRequest?.bloodGroup || ""
  );
  const [donationDate, setDonationDate] = useState(
    initialRequest?.donationDate || ""
  );
  const [donationTime, setDonationTime] = useState(
    initialRequest?.donationTime || ""
  );
  const [message, setMessage] = useState(initialRequest?.message || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const upazilas = getUpazilas(recipientDistrict);

  const requesterName = isEdit
    ? initialRequest?.requesterName || ""
    : user?.name || "";
  const requesterEmail = isEdit
    ? initialRequest?.requesterEmail || ""
    : user?.email || "";

  const backHref = isEdit
    ? user?.role === "admin" || user?.role === "volunteer"
      ? "/dashboard/all-blood-donation-request"
      : "/dashboard/my-donation-requests"
    : "/dashboard";

  const handleDistrictChange = (event) => {
    setRecipientDistrict(event.target.value);
    setRecipientUpazila("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const missing = requireFields({
      "Recipient name": recipientName,
      "Recipient district": recipientDistrict,
      "Recipient upazila": recipientUpazila,
      "Hospital name": hospitalName,
      "Full address": fullAddress,
      "Blood group": bloodGroup,
      "Donation date": donationDate,
      "Donation time": donationTime,
      "Request message": message,
    });
    if (missing) return setError(missing);

    const payload = {
      recipientName: recipientName.trim(),
      recipientDistrict,
      recipientUpazila,
      hospitalName: hospitalName.trim(),
      fullAddress: fullAddress.trim(),
      bloodGroup,
      donationDate,
      donationTime,
      message: message.trim(),
    };

    setLoading(true);

    try {
      const data = isEdit
        ? await updateDonationRequest(requestId, payload)
        : await createDonationRequest(payload);

      toast.success(
        data.message ||
          (isEdit
            ? "Donation request updated successfully"
            : "Donation request created successfully")
      );

      const role = user?.role || "donor";
      if (role === "admin" || role === "volunteer") {
        router.push("/dashboard/all-blood-donation-request");
      } else {
        router.push("/dashboard/my-donation-requests");
      }
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Could not save the donation request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="card border border-base-300 bg-base-100 shadow-sm"
      noValidate
    >
      <div className="card-body gap-5 p-5 sm:p-6">
        {error && (
          <div role="alert" className="alert alert-error alert-soft text-sm">
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="requester-name" className="label mb-1.5 font-medium">
              Requester name
            </label>
            <input
              id="requester-name"
              type="text"
              readOnly
              value={requesterName}
              placeholder="Loading your name..."
              className="input input-bordered w-full bg-base-200"
            />
          </div>

          <div>
            <label htmlFor="requester-email" className="label mb-1.5 font-medium">
              Requester email
            </label>
            <input
              id="requester-email"
              type="email"
              readOnly
              value={requesterEmail}
              placeholder="Loading your email..."
              className="input input-bordered w-full bg-base-200"
            />
          </div>
        </div>

        <div className="divider my-0" />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="recipient-name" className="label mb-1.5 font-medium">
              Recipient name
            </label>
            <input
              id="recipient-name"
              type="text"
              placeholder="Patient's full name"
              className="input input-bordered h-11 w-full"
              value={recipientName}
              onChange={(event) => setRecipientName(event.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="request-blood" className="label mb-1.5 font-medium">
              Blood group
            </label>
            <select
              id="request-blood"
              className="select select-bordered h-11 w-full"
              value={bloodGroup}
              onChange={(event) => setBloodGroup(event.target.value)}
              disabled={loading}
            >
              <option value="">Select blood group</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="request-district" className="label mb-1.5 font-medium">
              Recipient district
            </label>
            <select
              id="request-district"
              className="select select-bordered h-11 w-full"
              value={recipientDistrict}
              onChange={handleDistrictChange}
              disabled={loading}
            >
              <option value="">Select district</option>
              {DISTRICT_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="request-upazila" className="label mb-1.5 font-medium">
              Recipient upazila
            </label>
            <select
              id="request-upazila"
              className="select select-bordered h-11 w-full"
              value={recipientUpazila}
              onChange={(event) => setRecipientUpazila(event.target.value)}
              disabled={loading || !recipientDistrict}
            >
              <option value="">
                {recipientDistrict ? "Select upazila" : "Choose district first"}
              </option>
              {upazilas.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hospital-name" className="label mb-1.5 font-medium">
              Hospital name
            </label>
            <input
              id="hospital-name"
              type="text"
              placeholder="e.g. Dhaka Medical College Hospital"
              className="input input-bordered h-11 w-full"
              value={hospitalName}
              onChange={(event) => setHospitalName(event.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="full-address" className="label mb-1.5 font-medium">
              Full address
            </label>
            <input
              id="full-address"
              type="text"
              placeholder="e.g. Zahir Raihan Rd, Dhaka"
              className="input input-bordered h-11 w-full"
              value={fullAddress}
              onChange={(event) => setFullAddress(event.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="donation-date" className="label mb-1.5 font-medium">
              <CalendarDays className="size-4 text-primary" /> Donation date
            </label>
            <input
              id="donation-date"
              type="date"
              className="input input-bordered h-11 w-full"
              value={donationDate}
              onChange={(event) => setDonationDate(event.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="donation-time" className="label mb-1.5 font-medium">
              <Clock className="size-4 text-primary" /> Donation time
            </label>
            <input
              id="donation-time"
              type="time"
              className="input input-bordered h-11 w-full"
              value={donationTime}
              onChange={(event) => setDonationTime(event.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <div>
          <label htmlFor="request-message" className="label mb-1.5 font-medium">
            Request message
          </label>
          <textarea
            id="request-message"
            rows={4}
            placeholder="Explain why blood is needed and any helpful details for donors."
            className="textarea textarea-bordered w-full"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            disabled={loading}
          />
          {!isEdit && (
            <p className="mt-1.5 text-xs text-base-content/55">
              New requests always start with a pending status.
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-base-300 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Link href={backHref} className="btn btn-ghost rounded-full">
            <ArrowLeft className="size-4" /> Back
          </Link>
          <button
            type="submit"
            className="btn btn-primary rounded-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {isEdit ? "Updating..." : "Sending request..."}
              </>
            ) : (
              <>
                <Send className="size-4" />
                {isEdit ? "Update Donation Request" : "Send Request"}
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
