"use client";

import { useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  EllipsisVertical,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getAdminUsers, setUserRole, setUserStatus } from "@/lib/api";
import {
  USER_STATUSES,
  USER_STATUS_BADGE_CLASSES,
} from "@/lib/constants";
import { roleLabel } from "@/lib/roles";
import UserAvatar from "@/components/ui/user-avatar";
import Pagination from "@/components/ui/pagination";

const PAGE_SIZE = 8;

const ROLE_BADGE_CLASSES = {
  admin: "badge-primary",
  volunteer: "badge-secondary",
  donor: "badge-neutral",
};

export default function AllUsers() {
  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id;

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [actionUserId, setActionUserId] = useState("");

  useEffect(() => {
    let active = true;

    getAdminUsers({ status, page, limit: PAGE_SIZE })
      .then((data) => {
        if (!active) return;
        setUsers(data.users || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setError("");
        if (data.page && data.totalPages && data.page > data.totalPages) {
          setPage(data.totalPages);
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || "Could not load users");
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

  const handleStatusChange = async (user, nextStatus) => {
    document.activeElement?.blur();
    setActionUserId(user.id);

    try {
      const data = await setUserStatus(user.id, nextStatus);
      toast.success(data.message || "User status updated");
      refresh();
    } catch (actionError) {
      toast.error(actionError.message || "Could not update the user status");
    } finally {
      setActionUserId("");
    }
  };

  const handleRoleChange = async (user, nextRole) => {
    document.activeElement?.blur();
    setActionUserId(user.id);

    try {
      const data = await setUserRole(user.id, nextRole);
      toast.success(data.message || "User role updated");
      refresh();
    } catch (actionError) {
      toast.error(actionError.message || "Could not update the user role");
    } finally {
      setActionUserId("");
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow text-primary">Admin dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">All Users</h1>
        <p className="mt-2 max-w-2xl text-base-content/65">
          View every registered account. Block or unblock users and promote
          donors to volunteer or admin.
        </p>
      </header>

      <section className="card border border-base-300 bg-base-100">
        <div className="card-body p-0">
          <div className="flex flex-col justify-between gap-3 border-b border-base-300 p-5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="users-status-filter" className="text-sm font-medium">
                Filter by status
              </label>
              <select
                id="users-status-filter"
                className="select select-bordered select-sm w-40"
                value={status}
                onChange={handleStatusFilter}
                disabled={loading}
              >
                <option value="All">All statuses</option>
                {USER_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item === "active" ? "Active" : "Blocked"}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="badge badge-outline rounded-full px-3 py-3 font-semibold">
                {total} {total === 1 ? "user" : "users"}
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
          ) : users.length === 0 ? (
            <div className="p-10 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Users className="size-7" />
              </span>
              <p className="mt-3 font-semibold">No users found</p>
              <p className="mt-1 text-sm text-base-content/60">
                {status === "All"
                  ? "No user accounts exist yet."
                  : `No ${status} users found. Try another status filter.`}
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
                  Show all users
                </button>
              )}
            </div>
          ) : (
            <div className="p-5 pt-2">
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => {
                      const isSelf = user.id === currentUserId;
                      const isBusy = actionUserId === user.id;
                      const canMakeVolunteer = user.role === "donor";
                      const canMakeAdmin =
                        user.role === "donor" || user.role === "volunteer";

                      return (
                        <tr key={user.id} className="align-middle">
                          <td>
                            <div className="flex items-center gap-3">
                              <UserAvatar
                                name={user.name}
                                image={user.image}
                                className="size-10 text-sm"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold">{user.name}</p>
                                {isSelf && (
                                  <p className="text-xs text-primary">You</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="text-sm break-all">{user.email}</td>
                          <td>
                            <span
                              className={`badge badge-soft ${
                                ROLE_BADGE_CLASSES[user.role] ||
                                ROLE_BADGE_CLASSES.donor
                              }`}
                            >
                              {roleLabel(user.role)}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`badge badge-soft ${
                                USER_STATUS_BADGE_CLASSES[user.status] ||
                                USER_STATUS_BADGE_CLASSES.active
                              }`}
                            >
                              {user.status === "blocked" ? "Blocked" : "Active"}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center justify-end gap-2">
                              {isBusy && (
                                <Loader2 className="size-4 animate-spin text-primary" />
                              )}
                              <div className="dropdown dropdown-end">
                                <button
                                  type="button"
                                  tabIndex={0}
                                  className="btn btn-ghost btn-circle btn-sm"
                                  aria-label={`Actions for ${user.name}`}
                                  disabled={isBusy}
                                >
                                  <EllipsisVertical className="size-4" />
                                </button>
                                <ul
                                  tabIndex={0}
                                  className="dropdown-content menu z-40 mt-2 w-52 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
                                >
                                  {isSelf ? (
                                    <li className="pointer-events-none">
                                      <span className="text-xs text-base-content/50">
                                        You cannot change your own account
                                      </span>
                                    </li>
                                  ) : (
                                    <>
                                      {user.status === "active" ? (
                                        <li>
                                          <button
                                            type="button"
                                            className="text-error"
                                            onClick={() =>
                                              handleStatusChange(user, "blocked")
                                            }
                                          >
                                            <Ban className="size-4" /> Block user
                                          </button>
                                        </li>
                                      ) : (
                                        <li>
                                          <button
                                            type="button"
                                            className="text-success"
                                            onClick={() =>
                                              handleStatusChange(user, "active")
                                            }
                                          >
                                            <CheckCircle2 className="size-4" /> Unblock user
                                          </button>
                                        </li>
                                      )}

                                      {canMakeVolunteer && (
                                        <li>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleRoleChange(user, "volunteer")
                                            }
                                          >
                                            <UserCog className="size-4" /> Make volunteer
                                          </button>
                                        </li>
                                      )}

                                      {canMakeAdmin && (
                                        <li>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleRoleChange(user, "admin")
                                            }
                                          >
                                            <ShieldCheck className="size-4" /> Make admin
                                          </button>
                                        </li>
                                      )}

                                      {!canMakeVolunteer && !canMakeAdmin && (
                                        <li className="pointer-events-none">
                                          <span className="text-xs text-base-content/50">
                                            Role: {roleLabel(user.role)}
                                          </span>
                                        </li>
                                      )}
                                    </>
                                  )}
                                </ul>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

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
