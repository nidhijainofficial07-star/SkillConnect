
import { supabase } from "@/lib/supabase";

function getFileExtension(dataUrl: string) {
  const match = dataUrl.match(/^data:image\/(jpeg|png|webp);base64,/);
  const format = match?.[1];

  if (!format) {
    throw new Error("Unsupported image format.");
  }

  return format === "jpeg" ? "jpg" : format;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(",");
  const base64 = parts[1];

  if (!base64) {
    throw new Error("Invalid image data.");
  }

  const mime = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,/);
  const mimeType = mime?.[1];

  if (!mimeType) {
    throw new Error("Unsupported image format.");
  }

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new Blob([bytes], { type: mimeType });
}

export async function uploadProviderImage(
  userId: string,
  dataUrl: string,
  folder: "avatar" | "portfolio",
): Promise<string> {
  const extension = getFileExtension(dataUrl);
  const blob = dataUrlToBlob(dataUrl);

  const filePath = `${userId}/${folder}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("provider-media")
    .upload(filePath, blob, {
      contentType: blob.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("provider-media")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function uploadVerificationDocument(
  userId: string,
  file: File,
): Promise<string> {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ];

  const maxSize = 5 * 1024 * 1024; // 5 MB

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Only PDF, JPG and PNG documents are allowed.");
  }

  if (file.size > maxSize) {
    throw new Error(`${file.name} exceeds the 5 MB file size limit.`);
  }

  if (file.size === 0) {
    throw new Error(`${file.name} is empty.`);
  }

  const extension = file.type === "application/pdf"
    ? "pdf"
    : file.type === "image/png"
      ? "png"
      : "jpg";

  const filePath = `${userId}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("provider-documents")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  return filePath;
}
