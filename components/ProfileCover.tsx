"use client";

import Image from "next/image";
import { Camera, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient } from "@/lib/supabase";

const bucketName = "user-profile-covers";
const maxFileSize = 5 * 1024 * 1024;
const adminEmails = new Set([
  "rzie@test.com",
  "23-07535@g.batstate-u.edu.ph",
  "23-04187@g.batstate-u.edu.ph",
  "23-03562@g.batstate-u.edu.ph",
  "23-06334@g.batstate-u.edu.ph",
  "23-01265@g.batstate-u.edu.ph",
]);
const fileExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function getCoverPath(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function describeError(error: unknown) {
  return error instanceof Error ? error.message : "Please try again.";
}

export function ProfileCover({ userId }: { userId: string }) {
  const { user, refreshUser } = useProgress();
  const email = user?.email?.trim().toLowerCase() ?? "";
  const accountLabel = adminEmails.has(email) ? "Tanglaw Admin" : "Tanglaw member";
  const coverPath = getCoverPath(user?.user_metadata.profile_cover_path);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const currentObjectUrl = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!coverPath) {
      if (currentObjectUrl.current) URL.revokeObjectURL(currentObjectUrl.current);
      currentObjectUrl.current = null;
      return () => {
        active = false;
      };
    }

    void getSupabaseClient().storage
      .from(bucketName)
      .download(coverPath)
      .then(({ data, error: downloadError }) => {
        if (downloadError) throw downloadError;
        if (!active) return;
        const nextUrl = URL.createObjectURL(data);
        if (currentObjectUrl.current) URL.revokeObjectURL(currentObjectUrl.current);
        currentObjectUrl.current = nextUrl;
        setCoverUrl(nextUrl);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (active) setError(`Unable to load your cover image: ${describeError(loadError)}`);
      });

    return () => {
      active = false;
    };
  }, [coverPath]);

  useEffect(() => () => {
    if (currentObjectUrl.current) URL.revokeObjectURL(currentObjectUrl.current);
  }, []);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setNotice(null);

    if (!Object.hasOwn(fileExtensions, file.type) || file.size > maxFileSize) {
      setError("Choose a JPEG, PNG, WebP, or GIF image no larger than 5 MB.");
      return;
    }

    setIsSaving(true);
    let uploadedPath: string | null = null;
    let metadataUpdated = false;
    try {
      const supabase = getSupabaseClient();
      const path = `${userId}/${crypto.randomUUID()}.${fileExtensions[file.type]}`;
      const { error: uploadError } = await supabase.storage.from(bucketName).upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      uploadedPath = path;

      const { error: updateError } = await supabase.auth.updateUser({ data: { profile_cover_path: path } });
      if (updateError) throw updateError;
      metadataUpdated = true;

      const nextUrl = URL.createObjectURL(file);
      if (currentObjectUrl.current) URL.revokeObjectURL(currentObjectUrl.current);
      currentObjectUrl.current = nextUrl;
      setCoverUrl(nextUrl);
      setNotice("Your profile cover has been updated.");

      if (coverPath && coverPath !== path) {
        const { error: removeError } = await supabase.storage.from(bucketName).remove([coverPath]);
        if (removeError) setError(`Your cover was updated, but the previous image could not be removed: ${removeError.message}`);
      }

      try {
        await refreshUser();
      } catch {
        setError("Your cover was saved, but your account could not be refreshed. Reload the page to see it everywhere.");
      }
    } catch (uploadError) {
      if (uploadedPath && !metadataUpdated) {
        const { error: cleanupError } = await getSupabaseClient().storage.from(bucketName).remove([uploadedPath]);
        if (cleanupError) {
          setError(`Unable to update your cover: ${describeError(uploadError)}. Cleanup also failed: ${cleanupError.message}`);
          setIsSaving(false);
          return;
        }
      }
      setError(`Unable to update your cover: ${describeError(uploadError)}`);
    } finally {
      setIsSaving(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="profile-cover relative h-36 sm:h-[21.25rem]">
      {coverUrl && <Image src={coverUrl} alt="" fill sizes="100vw" unoptimized className="z-0 object-cover" />}
      <svg
        aria-hidden="true"
        viewBox="0 0 1600 240"
        preserveAspectRatio="xMidYMid slice"
        className="profile-circuit-art absolute inset-0 h-full w-full"
      >
        <path d="M0 176h210l42-42h156l30-30h178l36 36h143l40-40h183l44 44h160l38-38h180l42 42h158" />
        <path d="M280 0v55l44 44v44m322-143v36l-38 38v48m640-122v60l-38 38v41m198-139v38l-35 35v53" />
        <path d="M0 212h130l32-32h120m840-4h104l34-34h202l24-24h114" />
        <circle cx="210" cy="176" r="5" />
        <circle cx="636" cy="98" r="5" />
        <circle cx="1139" cy="144" r="5" />
        <circle cx="1439" cy="80" r="5" />
        <circle cx="282" cy="176" r="4" />
        <circle cx="1287" cy="176" r="4" />
      </svg>
      <span className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-100/90 backdrop-blur-xl sm:left-8 sm:top-7">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.9)]" />
        lEEarning profile
      </span>
      <span className="absolute right-5 top-4 z-10 rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-xl sm:right-8 sm:top-5">
        {accountLabel}
      </span>
      <div className="absolute bottom-4 right-5 z-10 flex items-center gap-2 sm:right-8">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isSaving}
          aria-label={isSaving ? "Saving cover picture..." : "Change cover"}
          title={isSaving ? "Saving cover picture..." : "Change cover"}
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-slate-950/45 px-0 text-sm font-medium text-white shadow-sm backdrop-blur-xl transition hover:bg-slate-950/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:px-4"
        >
          {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          <span className="sr-only sm:not-sr-only">{isSaving ? "Saving..." : "Change cover"}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        aria-label="Choose a cover photo"
        onChange={(event) => void handleFile(event.currentTarget.files?.[0])}
        className="sr-only"
        tabIndex={-1}
      />
      {(error || notice) && (
        <p
          role={error ? "alert" : "status"}
          className={`absolute bottom-3 left-4 z-10 max-w-[min(32rem,75%)] rounded-lg px-2.5 py-1.5 text-xs backdrop-blur-md sm:left-8 ${error ? "bg-rose-950/70 text-rose-100" : "bg-emerald-950/70 text-emerald-100"}`}
        >
          {error ?? notice}
        </p>
      )}
    </div>
  );
}
