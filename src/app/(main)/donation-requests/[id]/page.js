import RequestDetails from "@/components/requests/request-details";

export const metadata = {
  title: "Donation Request Details",
};

export default async function DonationRequestDetailsPage({ params }) {
  const { id } = await params;
  return <RequestDetails id={id} />;
}
