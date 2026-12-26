import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createHash } from "node:crypto";

export function normalizeStorageKey(value: string): string {
  const key = value.replace(/^\/+/, "");
  if (!key || key.length > 1024 || /[\x00-\x1f\\]/.test(key) || key.split("/").some(p => p === "." || p === "..")) throw new Error("Invalid storage key");
  return key;
}
export function hasIndependentStorage() {
  return Boolean(process.env.MEDIA_S3_ENDPOINT && process.env.MEDIA_S3_BUCKET && process.env.MEDIA_S3_ACCESS_KEY_ID && process.env.MEDIA_S3_SECRET_ACCESS_KEY);
}
function config() {
  if (!hasIndependentStorage()) throw new Error("Independent media storage is not configured");
  return {
    client: new S3Client({ endpoint: process.env.MEDIA_S3_ENDPOINT, region: process.env.MEDIA_S3_REGION || "auto", forcePathStyle: true,
      credentials: { accessKeyId: process.env.MEDIA_S3_ACCESS_KEY_ID!, secretAccessKey: process.env.MEDIA_S3_SECRET_ACCESS_KEY! } }),
    bucket: process.env.MEDIA_S3_BUCKET!,
  };
}
export async function hasStoredObject(key: string) {
  const { client, bucket } = config();
  try { await client.send(new HeadObjectCommand({ Bucket: bucket, Key: normalizeStorageKey(key) })); return true; }
  catch (e: any) { if (e?.$metadata?.httpStatusCode === 404 || e?.name === "NotFound") return false; throw e; }
  finally { client.destroy(); }
}
export async function putStoredObject(key: string, data: Buffer | Uint8Array | string, contentType: string) {
  const { client, bucket } = config();
  const body = typeof data === "string" ? Buffer.from(data) : Buffer.from(data);
  try {
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: normalizeStorageKey(key), Body: body, ContentType: contentType,
      Metadata: { sha256: createHash("sha256").update(body).digest("hex") } }));
  } finally { client.destroy(); }
}
export async function getStoredObjectUrl(key: string) {
  const { client, bucket } = config();
  try { return await getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: normalizeStorageKey(key) }), { expiresIn: 3600 }); }
  finally { client.destroy(); }
}
