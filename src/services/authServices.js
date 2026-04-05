import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../config/firebase";

export const loginUser = async (email, pass) => {
  try {
    const UserAuth = await signInWithEmailAndPassword(auth, email, pass);
    return { success: true, user: UserAuth, error: null };
  } catch (error) {
    let message = "Đăng nhập thất bại. Vui lòng thử lại.";
    if (
      error.code === "auth/user-not-found" ||
      error.code === "auth/invalid-credential"
    ) {
      message = "Tài khoản không tồn tại hoặc sai thông tin!";
    } else if (error.code === "auth/wrong-password") {
      message = "Mật khẩu không đúng!";
    } else if (error.code === "auth/invalid-email") {
      message = "Định dạng email không hợp lệ!";
    }
    return { success: false, user: null, error: message };
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: "lỗi khi đăng xuất" };
  }
};
