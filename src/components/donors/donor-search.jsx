"use client";

import { useState } from "react";
import { Droplet, Loader2, MapPin, Search, UserRound } from "lucide-react";
import { searchDonors } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/constants";
import { DISTRICT_NAMES, getUpazilas } from "@/lib/bangladesh-data";
import UserAvatar from "@/components/ui/user-avatar";

export default function DonorSearch() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [donors, setDonors] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const upazilas = getUpazilas(district);

  const handleDistrictChange = (event) => {
    setDistrict(event.target.value);
    setUpazila("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!bloodGroup && !district && !upazila) {
      setError("Please choose at least one filter before searching");
      return;
    }

    setLoading(true);

    try {
      const data = await searchDonors({ bloodGroup, district, upazila });
      setDonors(data.donors || []);
    } catch (searchError) {
      setError(searchError.message || "Could not search donors right now");
      setDonors(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-shell py-12 lg:py-16">
      <div className="max-w-2xl">
        <p className="eyebrow text-primary">Donor directory</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Search donors</h1>
        <p className="mt-3 leading-relaxed text-base-content/65">
          Choose a blood group and location to find active donors near you.
          Results only appear after you press the search button.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="card mt-8 border border-base-300 bg-base-100 shadow-sm"
        noValidate
      >
        <div className="card-body gap-5 p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="search-blood" className="label mb-1.5 font-medium">
                Blood group
              </label>
              <select
                id="search-blood"
                className="select select-bordered h-11 w-full"
                value={bloodGroup}
                onChange={(event) => setBloodGroup(event.target.value)}
              >
                <option value="">Any blood group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="search-district" className="label mb-1.5 font-medium">
                District
              </label>
              <select
                id="search-district"
                className="select select-bordered h-11 w-full"
                value={district}
                onChange={handleDistrictChange}
              >
                <option value="">Any district</option>
                {DISTRICT_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="search-upazila" className="label mb-1.5 font-medium">
                Upazila
              </label>
              <select
                id="search-upazila"
                className="select select-bordered h-11 w-full"
                value={upazila}
                onChange={(event) => setUpazila(event.target.value)}
                disabled={!district}
              >
                <option value="">
                  {district ? "Any upazila" : "Choose district first"}
                </option>
                {upazilas.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div role="alert" className="alert alert-error alert-soft text-sm">
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="btn btn-primary w-full rounded-full sm:w-auto"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Searching...
                </>
              ) : (
                <>
                  <Search className="size-4" /> Search donors
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {donors === null && !loading && (
        <div className="mt-8 rounded-3xl border border-dashed border-base-300 bg-base-200/40 p-8 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="size-7" />
          </span>
          <p className="mt-3 font-semibold">No donor data shown yet</p>
          <p className="mt-1 text-sm text-base-content/60">
            Fill in the search form above and press Search donors to see
            matching active donors.
          </p>
        </div>
      )}

      {loading && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card border border-base-300 bg-base-100">
              <div className="card-body flex-row items-center gap-4 p-5">
                <div className="skeleton size-14 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-5 w-32" />
                  <div className="skeleton h-4 w-40" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {donors !== null && !loading && (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">Matching donors</h2>
            <span className="badge badge-outline rounded-full px-3 py-3 font-semibold">
              {donors.length} {donors.length === 1 ? "donor" : "donors"} found
            </span>
          </div>

          {donors.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-dashed border-base-300 bg-base-200/40 p-8 text-center">
              <p className="font-semibold">No donors found for these filters</p>
              <p className="mt-1 text-sm text-base-content/60">
                Try a nearby upazila, a different district or another blood
                group.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor) => (
                <article
                  key={donor.id}
                  className="card h-full border border-base-300 bg-base-100 transition-shadow hover:shadow-md"
                >
                  <div className="card-body flex-row items-start gap-4 p-5">
                    <UserAvatar
                      name={donor.name}
                      image={donor.image}
                      className="size-14 text-base"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-lg font-semibold">
                          {donor.name}
                        </h3>
                        <span className="badge badge-primary badge-soft shrink-0 gap-1">
                          <Droplet className="size-3 fill-current" />
                          {donor.bloodGroup}
                        </span>
                      </div>
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-base-content/65">
                        <MapPin className="size-4 shrink-0 text-primary" />
                        <span>
                          {donor.upazila}, {donor.district}
                        </span>
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
