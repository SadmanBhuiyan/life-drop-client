import EditRequestView from "@/components/requests/edit-request-view";

export default async function EditDonationRequestPage({ params }) {
  const { id } = await params;
  return <EditRequestView id={id} />;
}
