import DonorSearch from "@/components/donors/donor-search";

export const metadata = {
  title: "Search Donors",
  description:
    "Search active Life Drop blood donors by blood group, district and upazila.",
};

export default function DonorsPage() {
  return <DonorSearch />;
}
