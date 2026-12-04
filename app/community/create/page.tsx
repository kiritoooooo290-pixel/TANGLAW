import { CreateCommunityPostForm } from "@/components/CreateCommunityPostForm";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function CreatePostPage() {
  return (
    <div className="community-theme min-h-screen bg-[#0e1113] text-slate-100">
      <Navbar />

      <main className="page-main page-container page-container--narrow">
        <div className="page-card border border-white/10 bg-[#181c1f]">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-sky-300">Create post</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Share with the community</h1>
          </div>

          <CreateCommunityPostForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
