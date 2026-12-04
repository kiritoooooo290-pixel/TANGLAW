"use client";

import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";

type PrivatePhoto = {
  path: string;
  url: string;
};

const bucketName = "user-photos";
const maxFileSize = 5 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const fileExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function revokePhotos(photos: PrivatePhoto[]) {
  photos.forEach((photo) => URL.revokeObjectURL(photo.url));
}

async function loadPrivatePhotos(userId: string) {
  const supabase = getSupabaseClient();
  const { data: files, error: listError } = await supabase.storage
    .from(bucketName)
    .list(userId, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  if (listError) throw listError;

  const results = await Promise.allSettled(
    files
      .filter((file) => file.id !== null)
      .map(async (file) => {
        const path = `${userId}/${file.name}`;
        const { data, error: downloadError } = await supabase.storage.from(bucketName).download(path);
        if (downloadError) throw downloadError;
        return { path, url: URL.createObjectURL(data) };
      }),
  );
  const failures = results.filter((result): result is PromiseRejectedResult => result.status === "rejected");
  const loadedPhotos = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
  if (failures.length) {
    revokePhotos(loadedPhotos);
    throw failures[0].reason;
  }
  return loadedPhotos;
}

export function PrivatePhotoGallery({ userId, profile = false }: { userId: string; profile?: boolean }) {
  const [photos, setPhotos] = useState<PrivatePhoto[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);
  useEffect(() => () => {
    revokePhotos(photos);
  }, [photos]);

  useEffect(() => {
    let active = true;
    const loadPhotos = async () => {
      const loadedPhotos = await loadPrivatePhotos(userId);
      if (!active) {
        revokePhotos(loadedPhotos);
        return;
      }
      setPhotos(loadedPhotos);
      setError(null);
    };

    void loadPhotos()
      .catch((loadError: unknown) => {
        if (active) setError(`Unable to load your private photos: ${errorMessage(loadError, "Please try again.")}`);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (selectedFiles.length === 0) {
      setError("Choose one or more photos to upload.");
      return;
    }
    const invalidFile = selectedFiles.find((file) => !allowedTypes.has(file.type) || file.size > maxFileSize);
    if (invalidFile) {
      setError("Choose JPEG, PNG, WebP, or GIF photos no larger than 5 MB each.");
      return;
    }

    setIsUploading(true);
    let uploadError: unknown = null;
    try {
      const supabase = getSupabaseClient();
      for (const file of selectedFiles) {
        const path = `${userId}/${crypto.randomUUID()}.${fileExtensions[file.type]}`;
        const { error: saveError } = await supabase.storage.from(bucketName).upload(path, file, {
          contentType: file.type,
          upsert: false,
        });
        if (saveError) throw saveError;
      }
    } catch (caughtError) {
      uploadError = caughtError;
    }

    if (!isMounted.current) return;
    setSelectedFiles([]);
    try {
      const loadedPhotos = await loadPrivatePhotos(userId);
      if (!isMounted.current) {
        revokePhotos(loadedPhotos);
        return;
      }
      setPhotos(loadedPhotos);
    } catch (refreshError) {
      if (!isMounted.current) return;
      setError(`Unable to refresh your photo gallery: ${errorMessage(refreshError, "Please try again.")}`);
      setIsUploading(false);
      return;
    }

    if (uploadError) {
      setError(`Unable to upload your photos: ${errorMessage(uploadError, "Please try again.")}`);
    } else {
      setNotice("Your photos have been uploaded to your private gallery.");
    }
    if (isMounted.current) setIsUploading(false);
  };

  return (
    <section className={`${profile ? "profile-glass" : "mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm"} rounded-2xl p-5 sm:p-6`} aria-labelledby="private-photos-heading">
      <div>
        <p className={`text-sm font-medium uppercase tracking-[0.14em] ${profile ? "text-sky-200" : "text-sky-700"}`}>Private gallery</p>
        <h2 id="private-photos-heading" className={`mt-1 text-xl font-semibold ${profile ? "text-white" : "text-slate-900"}`}>Your photos</h2>
        <p className={`mt-1 text-sm leading-6 ${profile ? "text-slate-300" : "text-slate-600"}`}>Only you can access these photos while signed in. Choose JPEG, PNG, WebP, or GIF files up to 5 MB each.</p>
      </div>

      <form onSubmit={handleUpload} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label htmlFor="private-photo-files" className={`flex-1 text-sm font-medium ${profile ? "text-slate-200" : "text-slate-700"}`}>
          Select photos
          <input
            id="private-photo-files"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={(event) => {
              setSelectedFiles(Array.from(event.target.files ?? []));
              setError(null);
              event.currentTarget.value = "";
            }}
            className={`mt-2 block w-full rounded-xl border px-3 py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:px-3 file:py-1.5 file:font-medium ${profile ? "border-white/10 bg-white/[0.06] text-slate-200 file:bg-white/10 file:text-sky-100" : "border-slate-200 bg-slate-50 text-slate-700 file:bg-sky-100 file:text-sky-800"}`}
          />
        </label>
        <button
          type="submit"
          disabled={isUploading || isLoading || selectedFiles.length === 0}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${profile ? "bg-white text-slate-950 hover:bg-sky-100" : "bg-sky-600 text-white hover:bg-sky-700"}`}
        >
          <ImagePlus className="h-4 w-4" />
          {isUploading ? "Uploading..." : "Upload photos"}
        </button>
      </form>

      {selectedFiles.length > 0 && <p className={`mt-2 text-sm ${profile ? "text-slate-400" : "text-slate-500"}`}>{selectedFiles.length} photo{selectedFiles.length === 1 ? "" : "s"} selected</p>}
      {notice && <p role="status" className={`mt-3 text-sm ${profile ? "text-emerald-200" : "text-emerald-700"}`}>{notice}</p>}
      {error && <p role="alert" className={`mt-3 text-sm ${profile ? "text-rose-200" : "text-rose-700"}`}>{error}</p>}

      {isLoading ? (
        <p role="status" className={`mt-5 text-sm ${profile ? "text-slate-300" : "text-slate-600"}`}>Loading your private gallery...</p>
      ) : photos.length ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <div key={photo.path} className={`overflow-hidden rounded-xl border ${profile ? "border-white/10 bg-white/[0.06]" : "border-slate-200 bg-slate-50"}`}>
              <Image src={photo.url} alt="Photo in your private gallery" width={480} height={360} unoptimized className="aspect-[4/3] h-auto w-full object-cover" />
            </div>
          ))}
        </div>
      ) : !error ? (
        <p className={`mt-5 rounded-xl p-4 text-sm ${profile ? "border border-white/10 bg-white/[0.04] text-slate-300" : "bg-slate-50 text-slate-600"}`}>Your private gallery is empty. Upload a photo to get started.</p>
      ) : null}
    </section>
  );
}
