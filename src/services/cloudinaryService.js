// src/services/cloudinaryService.js

// Lấy Cloud Name từ file .env
const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;

// ⚠️ QUAN TRỌNG: Sửa dòng này thành tên preset Unsigned của bạn (ví dụ: 'ml_default')
const UPLOAD_PRESET = "upload_preset";

export const uploadImageToCloudinary = async (imageUri) => {
  try {
    const data = new FormData();

    // TỐI ƯU 1: Tự động trích xuất tên file và loại ảnh thực tế
    // Thay vì fix cứng "image/jpeg", đoạn code này giúp app nhận diện cả PNG, JPG...
    const filename = imageUri.split("/").pop() || `photo_${Date.now()}.jpg`;
    const ext = filename.split(".").pop()?.toLowerCase() || "jpg";
    const mimeType =
      ext === "png"
        ? "image/png"
        : ext === "jpg" || ext === "jpeg"
          ? "image/jpeg"
          : `image/${ext}`;

    data.append("file", {
      uri: imageUri,
      type: mimeType,
      name: filename,
    });

    data.append("upload_preset", UPLOAD_PRESET);
    // Lưu ý: Không cần truyền cloud_name vào body vì nó đã nằm trên URL (fetch) rồi.

    // 2. Gửi gói hàng lên Cloudinary
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: data,
        // TUYỆT ĐỐI KHÔNG ĐỂ header Content-Type ở đây. Fetch trong React Native sẽ tự xử lý.
      },
    );

    const result = await response.json();

    // 3. Xử lý kết quả trả về
    if (result.secure_url) {
      return { success: true, url: result.secure_url };
    } else {
      // TỐI ƯU 2: Đọc chi tiết lỗi từ Cloudinary để biết đường mà sửa
      const errorMsg = result.error?.message || "Cloudinary không trả về URL";
      console.log("Lỗi từ Cloudinary:", errorMsg);
      return { success: false, error: errorMsg };
    }
  } catch (error) {
    console.error("Lỗi hệ thống khi up ảnh:", error);
    return {
      success: false,
      error: "Lỗi mạng hoặc không thể kết nối đến server ảnh",
    };
  }
};
