"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/api";
import UserAvatar from "@/components/ui/user-avatar";

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected image"));
    reader.readAsDataURL(file);
  });

export default function AvatarUpload({
  value = "",
  onChange,
  name = "",
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or smaller");
      return;
    }

    setUploading(true);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const data = await uploadImage(dataUrl);
      onChange?.(data.url);
      toast.success("Avatar uploaded successfully");
    } catch (uploadError) {
      const message = uploadError.message || "Could not upload the avatar";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <UserAvatar name={name || "New donor"} image={value} className="size-16 text-lg" />

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm rounded-full"
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ImagePlus className="size-4" />
            )}
            {uploading ? "Uploading..." : value ? "Change avatar" : "Upload avatar"}
          </button>

          {value && !disabled && !uploading && (
            <button
              type="button"
              className="btn btn-ghost btn-sm rounded-full"
              onClick={() => onChange?.("")}
            >
              <X className="size-4" /> Remove
            </button>
          )}
        </div>
        <p className="text-xs text-base-content/55">
          PNG, JPG, WEBP or GIF up to 2 MB. Uploaded to ImgBB.
        </p>
        {error && <p className="text-xs font-medium text-error">{error}</p>}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={handleFile}
        disabled={disabled || uploading}
      />
    </div>
  );
}
