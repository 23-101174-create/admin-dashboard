import supabase from "./supabase";

const bucket = "portfolio-images";
const limit = 5 * 1024 * 1024;

export const imageTypes = ["image/png", "image/jpeg", "image/webp"];

export function checkFile(file, types, names) {
  if (!types.includes(file.type)) return `${file.name} is not ${names}.`;
  if (file.size > limit) return `${file.name} is bigger than 5 MB.`;
  if (!file.size) return `${file.name} is empty.`;
  return "";
}

export async function uploadFile(file, folder, onProgress = () => {}, signal) {
  const { data } = await supabase.auth.getSession();
  const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path = `${folder}/${crypto.randomUUID().slice(0, 8)}-${name}`;

  await new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `${supabase.supabaseUrl}/storage/v1/object/${bucket}/${path}`);
    request.setRequestHeader("apikey", supabase.supabaseKey);
    request.setRequestHeader("Authorization", `Bearer ${data.session?.access_token}`);
    request.setRequestHeader("Content-Type", file.type);
    request.setRequestHeader("cache-control", "3600");
    request.upload.onprogress = ({ loaded, total }) => onProgress(Math.round((loaded / total) * 100));
    request.onload = () => (request.status < 300 ? resolve() : reject(new Error("upload")));
    request.onerror = () => reject(new Error("upload"));
    request.onabort = () => reject(new DOMException("Stopped", "AbortError"));
    signal?.addEventListener("abort", () => request.abort());
    request.send(file);
  });

  return { path, url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl };
}

export async function removeFiles(paths) {
  const list = paths.filter(Boolean);
  if (list.length) await supabase.storage.from(bucket).remove(list);
}

export const pathOf = (url) => url?.split(`/public/${bucket}/`)[1] || null;
