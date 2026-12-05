"use client";

import Image from "next/image";
import { Camera, Check, LoaderCircle, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient } from "@/lib/supabase";

const bucketName = "user-avatars";
const maxFileSize = 5 * 1024 * 1024;
const fileExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const cropSize = 224;
const outputSize = 512;

type CropImage = {
  image: HTMLImageElement;
  url: string;
};

function getAvatarPath(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function describeError(error: unknown) {
  return error instanceof Error ? error.message : "Please try again.";
}

export function ProfileAvatar({ userId, displayName }: { userId: string; displayName: string }) {
  const { user, refreshUser } = useProgress();
  const avatarPath = getAvatarPath(user?.user_metadata.avatar_path);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(avatarPath));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cropImage, setCropImage] = useState<CropImage | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const currentObjectUrl = useRef<string | null>(null);
  const pendingCropUrl = useRef<string | null>(null);
  const dragPosition = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  useEffect(() => {
    let active = true;
    if (!avatarPath) {
      return () => {
        active = false;
      };
    }

    void getSupabaseClient().storage
      .from(bucketName)
      .download(avatarPath)
      .then(({ data, error: downloadError }) => {
        if (downloadError) throw downloadError;
        if (!active) return;
        const nextUrl = URL.createObjectURL(data);
        if (currentObjectUrl.current) URL.revokeObjectURL(currentObjectUrl.current);
        currentObjectUrl.current = nextUrl;
        setAvatarUrl(nextUrl);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (active) setError(`Unable to load your avatar: ${describeError(loadError)}`);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [avatarPath]);

  useEffect(() => () => {
    if (currentObjectUrl.current) URL.revokeObjectURL(currentObjectUrl.current);
    if (pendingCropUrl.current) URL.revokeObjectURL(pendingCropUrl.current);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!cropImage || !dialog || dialog.open) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [cropImage]);

  const uploadAvatar = async (file: File) => {
    setError(null);
    setNotice(null);

    setIsSaving(true);
    let uploadedPath: string | null = null;
    try {
      const supabase = getSupabaseClient();
      const path = `${userId}/${crypto.randomUUID()}.${fileExtensions[file.type]}`;
      const { error: uploadError } = await supabase.storage.from(bucketName).upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      uploadedPath = path;

      const { error: updateError } = await supabase.auth.updateUser({ data: { avatar_path: path } });
      if (updateError) {
        const { error: cleanupError } = await supabase.storage.from(bucketName).remove([path]);
        if (cleanupError) {
          throw new Error(`Unable to save your avatar: ${updateError.message}. The uploaded image also could not be removed: ${cleanupError.message}`);
        }
        throw updateError;
      }

      const nextUrl = URL.createObjectURL(file);
      if (currentObjectUrl.current) URL.revokeObjectURL(currentObjectUrl.current);
      currentObjectUrl.current = nextUrl;
      setAvatarUrl(nextUrl);
      setNotice("Your profile picture has been updated.");

      const previousPath = avatarPath;
      if (previousPath && previousPath !== path) {
        const { error: removeError } = await supabase.storage.from(bucketName).remove([previousPath]);
        if (removeError) setError(`Your avatar was updated, but the previous image could not be removed: ${removeError.message}`);
      }

      try {
        await refreshUser();
      } catch {
        setError("Your avatar was saved, but your account could not be refreshed. Reload the page to see it everywhere.");
      }
    } catch (uploadError) {
      if (uploadedPath && getAvatarPath(user?.user_metadata.avatar_path) !== uploadedPath) {
        const { error: cleanupError } = await getSupabaseClient().storage.from(bucketName).remove([uploadedPath]);
        if (cleanupError) {
          setError(`Unable to finish updating your avatar: ${describeError(uploadError)}. Cleanup also failed: ${cleanupError.message}`);
          setIsSaving(false);
          return;
        }
      }
      setError(`Unable to update your avatar: ${describeError(uploadError)}`);
    } finally {
      setIsSaving(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setNotice(null);
    if (!Object.hasOwn(fileExtensions, file.type) || file.size > maxFileSize) {
      setError("Choose a JPEG, PNG, WebP, or GIF image no larger than 5 MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const image = new window.Image();
      image.src = url;
      await image.decode();
      setZoom(1);
      setPanX(0);
      setPanY(0);
      pendingCropUrl.current = url;
      setCropImage({ image, url });
    } catch (loadError) {
      URL.revokeObjectURL(url);
      setError(`Unable to open this image for cropping: ${describeError(loadError)}`);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const closeCrop = () => {
    if (pendingCropUrl.current) URL.revokeObjectURL(pendingCropUrl.current);
    pendingCropUrl.current = null;
    setCropImage(null);
    setZoom(1);
    setPanX(0);
    setPanY(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  const applyCrop = async () => {
    if (!cropImage || isSaving) return;
    const { image } = cropImage;
    const coverScale = cropSize / Math.min(image.naturalWidth, image.naturalHeight) * zoom;
    const width = image.naturalWidth * coverScale;
    const height = image.naturalHeight * coverScale;
    const maxPanX = (width - cropSize) / 2;
    const maxPanY = (height - cropSize) / 2;
    const sourceSize = Math.min(image.naturalWidth, image.naturalHeight) / zoom;
    const sourceX = Math.max(0, Math.min(
      image.naturalWidth - sourceSize,
      image.naturalWidth / 2 - (panX / 100 * maxPanX) / coverScale - sourceSize / 2,
    ));
    const sourceY = Math.max(0, Math.min(
      image.naturalHeight - sourceSize,
      image.naturalHeight / 2 - (panY / 100 * maxPanY) / coverScale - sourceSize / 2,
    ));
    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;

    try {
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser could not prepare the cropped image.");
      context.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, outputSize, outputSize);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error("Your browser could not create the cropped image."));
        }, "image/jpeg", 0.92);
      });
      const croppedFile = new File([blob], "avatar.jpg", { type: "image/jpeg" });
      closeCrop();
      await uploadAvatar(croppedFile);
    } catch (cropError) {
      setError(`Unable to crop your profile picture: ${describeError(cropError)}`);
    }
  };

  const handleCropPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragPosition.current = { x: event.clientX, y: event.clientY, panX, panY };
  };

  const handleCropPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragPosition.current;
    if (!drag || !cropImage) return;
    const coverScale = cropSize / Math.min(cropImage.image.naturalWidth, cropImage.image.naturalHeight) * zoom;
    const maxPanX = (cropImage.image.naturalWidth * coverScale - cropSize) / 2;
    const maxPanY = (cropImage.image.naturalHeight * coverScale - cropSize) / 2;
    setPanX(maxPanX ? Math.max(-100, Math.min(100, drag.panX + (event.clientX - drag.x) / maxPanX * 100)) : 0);
    setPanY(maxPanY ? Math.max(-100, Math.min(100, drag.panY + (event.clientY - drag.y) / maxPanY * 100)) : 0);
  };

  const cropDimensions = cropImage
    ? {
      width: cropImage.image.naturalWidth * cropSize / Math.min(cropImage.image.naturalWidth, cropImage.image.naturalHeight) * zoom,
      height: cropImage.image.naturalHeight * cropSize / Math.min(cropImage.image.naturalWidth, cropImage.image.naturalHeight) * zoom,
    }
    : null;

  return (
    <div id="profile-avatar" className="flex flex-col items-center gap-2">
      <div className="profile-avatar-frame group relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#10151e] bg-gradient-to-br from-sky-300 via-cyan-400 to-violet-400 text-2xl font-bold text-slate-950 shadow-[0_12px_42px_rgba(56,189,248,0.28)] sm:h-32 sm:w-32 sm:text-4xl lg:h-40 lg:w-40 lg:text-5xl 2xl:h-44 2xl:w-44">
        {avatarUrl ? (
          <Image src={avatarUrl} alt={`${displayName}'s profile picture`} fill sizes="(min-width: 1536px) 176px, (min-width: 1024px) 160px, (min-width: 640px) 128px, 96px" unoptimized className="object-cover" />
        ) : isLoading ? (
          <LoaderCircle className="h-7 w-7 animate-spin text-slate-900" />
        ) : (
          displayName.trim().charAt(0).toUpperCase() || <UserRound className="h-9 w-9" />
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isSaving}
          aria-label="Change profile picture"
          className="absolute inset-0 flex items-end justify-center bg-slate-950/0 pb-2 text-white opacity-0 transition duration-300 hover:bg-slate-950/45 hover:opacity-100 focus-visible:bg-slate-950/45 focus-visible:opacity-100 disabled:cursor-wait group-hover:bg-slate-950/35 group-hover:opacity-100"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-slate-950/50 backdrop-blur-md">
            {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          </span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(event) => void handleFile(event.currentTarget.files?.[0])}
        className="sr-only"
        tabIndex={-1}
      />
      {cropImage && cropDimensions && (
        <dialog
          ref={dialogRef}
          aria-labelledby="profile-avatar-crop-title"
          onCancel={(event) => {
            event.preventDefault();
            closeCrop();
          }}
          className="profile-avatar-crop-dialog"
        >
          <section className="profile-avatar-crop-panel">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="profile-avatar-crop-title" className="text-lg font-semibold">Adjust profile picture</h2>
                <p className="mt-1 text-sm text-slate-500">Drag the image to reposition it, then zoom and crop.</p>
              </div>
              <button
                type="button"
                onClick={closeCrop}
                aria-label="Cancel profile picture crop"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div
              className="profile-avatar-crop-window mx-auto mt-6"
              onPointerDown={handleCropPointerDown}
              onPointerMove={handleCropPointerMove}
              onPointerUp={() => { dragPosition.current = null; }}
              onPointerCancel={() => { dragPosition.current = null; }}
              role="img"
              aria-label="Circular preview of the cropped profile picture"
            >
              <Image
                src={cropImage.url}
                alt=""
                width={Math.ceil(cropDimensions.width)}
                height={Math.ceil(cropDimensions.height)}
                unoptimized
                draggable={false}
                style={{
                  width: `${cropDimensions.width}px`,
                  height: `${cropDimensions.height}px`,
                  left: `calc(50% + ${panX / 100 * (cropDimensions.width - cropSize) / 2}px)`,
                  top: `calc(50% + ${panY / 100 * (cropDimensions.height - cropSize) / 2}px)`,
                }}
              />
            </div>
            <label htmlFor="profile-avatar-zoom" className="mt-6 block text-sm font-medium">
              Zoom <span className="font-normal text-slate-500">{zoom.toFixed(1)}×</span>
            </label>
            <input
              id="profile-avatar-zoom"
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              autoFocus
              className="mt-2 w-full accent-sky-600"
            />
            <label htmlFor="profile-avatar-horizontal" className="mt-4 block text-sm font-medium">
              Horizontal position
            </label>
            <input
              id="profile-avatar-horizontal"
              type="range"
              min="-100"
              max="100"
              step="1"
              value={panX}
              onChange={(event) => setPanX(Number(event.target.value))}
              className="mt-2 w-full accent-sky-600"
            />
            <label htmlFor="profile-avatar-vertical" className="mt-4 block text-sm font-medium">
              Vertical position
            </label>
            <input
              id="profile-avatar-vertical"
              type="range"
              min="-100"
              max="100"
              step="1"
              value={panY}
              onChange={(event) => setPanY(Number(event.target.value))}
              className="mt-2 w-full accent-sky-600"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={closeCrop} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void applyCrop()}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-wait disabled:opacity-60"
              >
                {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Use photo
              </button>
            </div>
          </section>
        </dialog>
      )}
      {error && <p role="alert" className="max-w-48 text-center text-xs text-rose-200">{error}</p>}
      {notice && <p role="status" className="max-w-48 text-center text-xs text-emerald-200">{notice}</p>}
    </div>
  );
}
