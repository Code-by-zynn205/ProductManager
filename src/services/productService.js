// src/services/productService.js
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    updateDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";

const COLLECTION_NAME = "sanpham";

// Hàm 1: Lắng nghe danh sách sản phẩm theo thời gian thực (Real-time)
export const subscribeToProducts = (onDataReceived, onError) => {
  const q = query(collection(db, COLLECTION_NAME));

  // onSnapshot sẽ tự động chạy lại mỗi khi database có người thêm/sửa/xóa
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id, // Lấy ID của document
        ...doc.data(), // Lấy toàn bộ dữ liệu bên trong (tensp, giasp...)
      }));
      // Gửi dữ liệu về cho giao diện
      onDataReceived(data);
    },
    (error) => {
      console.error("Lỗi khi lấy sản phẩm:", error);
      if (onError) onError(error);
    },
  );

  // Trả về hàm "hủy lắng nghe" để dùng khi người dùng tắt ứng dụng
  return unsubscribe;
};

// Hàm 2: Xóa sản phẩm
export const deleteProduct = async (productId) => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, productId));
    return { success: true, error: null };
  } catch (error) {
    return {
      success: false,
      error: "Không thể xóa sản phẩm. Vui lòng thử lại.",
    };
  }
};
// Hàm 3: Thêm sản phẩm mới
export const addProduct = async (productData) => {
  try {
    // Gọi addDoc để Firebase tự tạo ID ngẫu nhiên và lưu dữ liệu vào
    await addDoc(collection(db, COLLECTION_NAME), productData);
    return { success: true, error: null };
  } catch (error) {
    console.error("Lỗi thêm sản phẩm:", error);
    return {
      success: false,
      error: "Không thể thêm sản phẩm. Vui lòng thử lại.",
    };
  }
};
// Hàm 4: Cập nhật (Sửa) sản phẩm
export const updateProduct = async (productId, updatedData) => {
  try {
    // Tìm đúng cái document có ID đó và đè dữ liệu mới lên
    await updateDoc(doc(db, COLLECTION_NAME, productId), updatedData);
    return { success: true, error: null };
  } catch (error) {
    console.error("Lỗi sửa sản phẩm:", error);
    return {
      success: false,
      error: "Không thể cập nhật sản phẩm. Vui lòng thử lại.",
    };
  }
};
