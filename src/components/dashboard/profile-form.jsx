"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Mail,
  Pencil,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getProfile, updateProfile } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/constants";
import { DISTRICT_NAMES, getUpazilas } from "@/lib/bangladesh-data";
import { requireFields } from "@/lib/validation";
import { roleLabel } from "@/lib/roles";
import AvatarUpload from "@/components/ui/avatar-upload";

const emptyForm = {
  name: "",
  email: "",
  image: "",
  bloodGroup: "",
  district: "",
  upazila: "",
};

export default function ProfileForm() {
  const { refetch: refetchSession } = authClient.useSession();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;

    getProfile()
      .then((data) => {
        if (!active) return;
        const user = data.user;
        setProfile(user);
        setForm({
          name: user.name || "",
          email: user.email || "",
          image: user.image || "",
          bloodGroup: user.bloodGroup || "",
          district: user.district || "",
          upazila: user.upazila || "",
        });
        setError("");
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || "Could not load your profile");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setError("");
    setReloadKey((value) => value + 1);
  };

  const upazilas = getUpazilas(form.district);

  const handleDistrictChange = (event) => {
    setForm((current) => ({
      ...current,
      district: event.target.value,
      upazila: "",
    }));
  };

  const startEditing = () => {
    setForm({
      name: profile?.name || "",
      email: profile?.email || "",
      image: profile?.image || "",
      bloodGroup: profile?.bloodGroup || "",
      district: profile?.district || "",
      upazila: profile?.upazila || "",
    });
    setActionError("");
    setEditing(true);
  };

  const cancelEditing = () => {
    setForm({
      name: profile?.name || "",
      email: profile?.email || "",
      image: profile?.image || "",
      bloodGroup: profile?.bloodGroup || "",
      district: profile?.district || "",
      upazila: profile?.upazila || "",
    });
    setActionError("");
    setEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setActionError("");

    const missing = requireFields({
      Name: form.name,
      "Blood group": form.bloodGroup,
      District: form.district,
      Upazila: form.upazila,
    });
    if (missing) return setActionError(missing);

    setSaving(true);

    try {
      // Email is intentionally left out of the payload and can never change.
      const data = await updateProfile({
        name: form.name.trim(),
        image: form.image,
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      });
      const user = data.user;
      setProfile(user);
      setForm({
        name: user.name || "",
        email: user.email || "",
        image: user.image || "",
        bloodGroup: user.bloodGroup || "",
        district: user.district || "",
        upazila: user.upazila || "",
      });
      setEditing(false);
      // Keep the sidebar/navbar name and avatar in sync without a page refresh.
      try {
        await refetchSession();
      } catch {
        // The profile was saved even if refreshing the session failed.
      }
      toast.success(data.message || "Profile updated successfully");
    } catch (saveError) {
      setActionError(saveError.message || "Could not update your profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="space-y-3">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-10 w-56" />
          <div className="skeleton h-4 w-80 max-w-full" />
        </div>
        <div className="skeleton h-[28rem] w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="alert alert-error alert-soft flex-col items-start gap-3 sm:flex-row sm:items-center">
        <span>{error || "Could not load your profile"}</span>
        <button type="button" className="btn btn-sm rounded-full" onClick={retry}>
          <RefreshCw className="size-4" /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="eyebrow text-primary">Account settings</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">My Profile</h1>
        <p className="mt-2 max-w-2xl text-base-content/65">
          View and update your personal information. Your email address is used
          for sign in and can never be changed.
        </p>
      </header>

      <form
        onSubmit={handleSave}
        className="card border border-base-300 bg-base-100 shadow-sm"
        noValidate
      >
        <div className="card-body gap-5 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-base-300 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold">Profile information</h2>
              <p className="mt-0.5 text-sm text-base-content/60">
                {roleLabel(profile.role)} account · {profile.status === "blocked" ? "Blocked" : "Active"}
              </p>
            </div>

            {editing ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm rounded-full"
                  onClick={cancelEditing}
                  disabled={saving}
                >
                  <X className="size-4" /> Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm rounded-full"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="size-4" /> Save
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm self-start rounded-full sm:self-auto"
                onClick={startEditing}
              >
                <Pencil className="size-4" /> Edit
              </button>
            )}
          </div>

          {actionError && (
            <div role="alert" className="alert alert-error alert-soft text-sm">
              <span>{actionError}</span>
            </div>
          )}

          <div>
            <span className="label mb-1.5 font-medium">Avatar</span>
            <AvatarUpload
              name={form.name || profile.name}
              value={form.image}
              onChange={(url) => setForm((current) => ({ ...current, image: url }))}
              disabled={!editing || saving}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className="label mb-1.5 font-medium">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                className={`input input-bordered h-11 w-full ${
                  !editing ? "bg-base-200" : ""
                }`}
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                readOnly={!editing}
                disabled={saving}
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="label mb-1.5 font-medium">
                <Mail className="size-4 text-primary" /> Email address
              </label>
              <input
                id="profile-email"
                type="email"
                className="input input-bordered h-11 w-full cursor-not-allowed bg-base-200"
                value={form.email}
                readOnly
                tabIndex={-1}
                aria-readonly="true"
              />
              <p className="mt-1 text-xs text-base-content/50">
                Email cannot be edited.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="profile-blood" className="label mb-1.5 font-medium">
                Blood group
              </label>
              <select
                id="profile-blood"
                className={`select select-bordered h-11 w-full ${
                  !editing ? "bg-base-200" : ""
                }`}
                value={form.bloodGroup}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    bloodGroup: event.target.value,
                  }))
                }
                disabled={!editing || saving}
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-district" className="label mb-1.5 font-medium">
                District
              </label>
              <select
                id="profile-district"
                className={`select select-bordered h-11 w-full ${
                  !editing ? "bg-base-200" : ""
                }`}
                value={form.district}
                onChange={handleDistrictChange}
                disabled={!editing || saving}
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
              <label htmlFor="profile-upazila" className="label mb-1.5 font-medium">
                Upazila
              </label>
              <select
                id="profile-upazila"
                className={`select select-bordered h-11 w-full ${
                  !editing ? "bg-base-200" : ""
                }`}
                value={form.upazila}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    upazila: event.target.value,
                  }))
                }
                disabled={!editing || saving || !form.district}
              >
                <option value="">
                  {form.district ? "Select upazila" : "Choose district first"}
                </option>
                {upazilas.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
