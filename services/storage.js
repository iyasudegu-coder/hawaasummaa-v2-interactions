import { storage, STORAGE_ID, ID } from "@/lib/appwrite";

// Upload image
export async function uploadingImage(file, userId) {
  try {
    console.log("uploading image for user", userId);

    const fileID = ID.unique();
    const result = await storage.createFile(STORAGE_ID, fileID, file);

    const imageURL = getImageURL(result.$id);

    console.log("image uploaded:", imageURL);
    return { success: true, fileID: result.$id, imageURL };
  } catch (error) {
    console.error("upload error", error.message);
    return { success: false, error: error.message };
  }
}

// Get image URL
export function getImageURL(fileId) {
  return `https://fra.cloud.appwrite.io/v1/storage/buckets/${STORAGE_ID}/files/${fileId}/view?project=6b1055dd000ff5a6a5cb`;
}

// Preview image before upload
export function previewImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to preview image"));
    reader.readAsDataURL(file);
  });
}