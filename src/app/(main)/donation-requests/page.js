import PublicRequests from "@/components/requests/public-requests";

export const metadata = {
  title: "Donation Requests",
  description:
    "Browse pending blood donation requests on Life Drop and sign in to respond.",
};

export default function DonationRequestsPage() {
  return <PublicRequests />;
}
