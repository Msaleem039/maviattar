import { v2 as cloudinary } from "cloudinary";

let configured = false;

function client() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud_name || !api_key || !api_secret) return null;
  if (!configured) {
    cloudinary.config({ cloud_name, api_key, api_secret });
    configured = true;
  }
  return cloudinary;
}

function folder() {
  return process.env.CLOUDINARY_FOLDER || "maviattar";
}

function uploadBuffer(cloud, buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloud.uploader.upload_stream({ folder: folder(), resource_type: "image" }, (error, result) => {
      if (error || !result) reject(error || new Error("upload"));
      else resolve(result);
    });
    stream.end(buffer);
  });
}

export async function storeImage(image, file) {
  if (file && file.size > 0) {
    const cloud = client();
    if (!cloud) return { ok: false, code: "upload_unconfigured" };
    const uploaded = await uploadBuffer(cloud, Buffer.from(await file.arrayBuffer()));
    return { ok: true, url: uploaded.secure_url };
  }
  if (typeof image === "string" && image.startsWith("data:")) {
    const cloud = client();
    if (!cloud) return { ok: false, code: "upload_unconfigured" };
    const uploaded = await cloud.uploader.upload(image, { folder: folder(), resource_type: "image" });
    return { ok: true, url: uploaded.secure_url };
  }
  return { ok: true, url: typeof image === "string" ? image : "" };
}

export async function destroyCloudinary(url) {
  if (!url || !String(url).includes("res.cloudinary.com")) return;
  const cloud = client();
  if (!cloud) return;
  const match = String(url).match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/);
  if (match?.[1]) await cloud.uploader.destroy(match[1]);
}
