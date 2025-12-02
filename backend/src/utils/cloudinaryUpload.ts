import cloudinary from '../config/cloudinary';
import { Readable } from 'stream';

interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

/**
 * Upload file buffer to Cloudinary
 */
export const uploadToCloudinary = (
  fileBuffer: Buffer,
  folder: string = 'vssane',
  options: any = {}
): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    // Default configuration
    const uploadConfig: any = {
      folder,
      resource_type: 'auto',
      ...options,
    };

    // Only apply image transformations if not explicitly disabled
    if (!options.skipTransformation && folder.includes('documents') === false) {
      uploadConfig.transformation = [
        { width: 500, height: 500, crop: 'limit' },
        { quality: 'auto:good' },
      ];
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadConfig,
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result) {
          resolve(result as CloudinaryUploadResult);
        } else {
          reject(new Error('Upload failed'));
        }
      }
    );

    // Convert buffer to stream and pipe to Cloudinary
    const bufferStream = Readable.from(fileBuffer);
    bufferStream.pipe(uploadStream);
  });
};

/**
 * Delete file from Cloudinary by public ID
 */
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    throw new Error(`Failed to delete file from Cloudinary: ${error}`);
  }
};

/**
 * Extract public ID from Cloudinary URL
 */
export const getPublicIdFromUrl = (url: string): string | null => {
  try {
    const urlParts = url.split('/');
    const fileWithExtension = urlParts[urlParts.length - 1];
    const publicId = fileWithExtension.split('.')[0];

    // Include folder if present
    const folderIndex = urlParts.indexOf('vssane');
    if (folderIndex !== -1) {
      return `vssane/${publicId}`;
    }

    return publicId;
  } catch (error) {
    return null;
  }
};
