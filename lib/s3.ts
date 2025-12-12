import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createS3Client, getBucketConfig } from "./aws-config";

const s3Client = createS3Client();
const { bucketName, folderPrefix } = getBucketConfig();

/**
 * Upload a file to S3
 * @param buffer File buffer
 * @param fileName Original file name
 * @param isPublic Whether the file should be publicly accessible
 * @returns S3 key (cloud_storage_path)
 */
export async function uploadFile(
  buffer: Buffer,
  fileName: string,
  isPublic = false,
  contentType?: string
): Promise<string> {
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = isPublic ? "public/uploads" : "uploads";
  const key = `${folderPrefix}${path}/${timestamp}-${sanitizedFileName}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: buffer,
    ContentType: contentType
  });

  await s3Client.send(command);
  return key;
}

/**
 * Get file URL (public or signed)
 * @param cloudStoragePath S3 key
 * @param isPublic Whether to generate public URL or signed URL
 * @returns File URL
 */
export async function getFileUrl(
  cloudStoragePath: string,
  isPublic: boolean
): Promise<string> {
  if (!cloudStoragePath) return "";

  if (isPublic) {
    // Generate public URL
    const region = process.env.AWS_REGION ?? "us-east-1";
    return `https://${bucketName}.s3.${region}.amazonaws.com/${cloudStoragePath}`;
  } else {
    // Generate signed URL with 1 hour expiry
    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: cloudStoragePath
    });
    return await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  }
}

/**
 * Delete a file from S3
 * @param cloudStoragePath S3 key
 */
export async function deleteFile(cloudStoragePath: string): Promise<void> {
  if (!cloudStoragePath) return;

  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: cloudStoragePath
  });

  await s3Client.send(command);
}
