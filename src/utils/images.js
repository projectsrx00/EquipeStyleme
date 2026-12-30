import { IMAGE_MAX_DIMENSION, IMAGE_QUALITY } from "./constants";

export const MAX_IMAGE_FILE_SIZE = 10 * 1024 * 1024;

export function isDataUrl(value) {
  return typeof value === "string" && value.startsWith("data:");
}

export function isHttpUrl(value) {
  return /^https?:\/\/\S+$/i.test(String(value || "").trim());
}

export function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Image could not be read"));
    reader.onload = () => {
      const image = new Image();

      image.onerror = () => reject(new Error("Invalid image"));
      image.onload = () => {
        const ratio = Math.min(
          1,
          IMAGE_MAX_DIMENSION / Math.max(image.width, image.height)
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));

        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", IMAGE_QUALITY));
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}
