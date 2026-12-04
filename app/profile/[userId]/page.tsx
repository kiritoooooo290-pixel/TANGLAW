import PublicProfilePage from "@/components/PublicProfilePage";

export default async function Page({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  return <PublicProfilePage userId={userId} />;
}
