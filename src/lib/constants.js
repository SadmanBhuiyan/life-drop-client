export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export const REQUEST_STATUSES = ["pending", "inprogress", "done", "canceled"];

export const USER_STATUSES = ["active", "blocked"];

export const USER_ROLES = ["donor", "volunteer", "admin"];

export const STATUS_LABELS = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export const STATUS_BADGE_CLASSES = {
  pending: "badge-warning",
  inprogress: "badge-info",
  done: "badge-success",
  canceled: "badge-error",
};

export const USER_STATUS_BADGE_CLASSES = {
  active: "badge-success",
  blocked: "badge-error",
};
