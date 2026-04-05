// src/screens/LoginScreen.js
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
// Import nhân viên bảo vệ của chúng ta vào
import { loginUser } from "../services/authServices";

export default function LoginScreen() {
  const router = useRouter(); // Dùng để chuyển trang
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Hàm chạy khi bấm nút Đăng nhập
  const handleLoginClick = async () => {
    // 1. Kiểm tra xem người dùng có bỏ trống không
    if (!email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ email và mật khẩu!");
      return;
    }

    // 2. Bật cờ loading xoay xoay
    setLoading(true);

    // 3. Nhờ Service đăng nhập giúp
    const result = await loginUser(email.trim(), password);

    // 4. Tắt cờ loading
    setLoading(false);

    // 5. Xử lý kết quả
    if (result.success) {
      // Đăng nhập đúng -> Chuyển sang trang danh sách sản phẩm (tí nữa mình tạo)
      Alert.alert("Thành công", "Chào mừng bạn quay lại!");
      router.replace("/product-list"); // Tạm thời comment dòng này lại vì mình chưa tạo trang product-list
    } else {
      // Đăng nhập sai -> Báo lỗi
      Alert.alert("Lỗi đăng nhập", result.error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản Lý Sản Phẩm</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập email của bạn..."
        value={email}
        onChangeText={setEmail} // Cập nhật biến email mỗi khi gõ
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Nhập mật khẩu..."
        value={password}
        onChangeText={setPassword} // Cập nhật biến password mỗi khi gõ
        secureTextEntry={true} // Mã hóa dấu ***
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleLoginClick}
        disabled={loading} // Nút sẽ bị vô hiệu hóa khi đang loading
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Đăng Nhập</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

// Style cơ bản cho dễ nhìn
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#333",
  },
  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  button: {
    backgroundColor: "#6633ee",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
