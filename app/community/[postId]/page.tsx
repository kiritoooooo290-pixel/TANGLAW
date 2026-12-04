import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { CommunityPostDetails } from "@/components/CommunityPostDetails";

export default async function CommunityPostPage({ params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;

  return (
    <div className="community-theme min-h-screen bg-[#0e1113] text-slate-100">
      <Navbar />

      <CommunityPostDetails postId={postId} />

      <Footer />
    </div>
  );
}
