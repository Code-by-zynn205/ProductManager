// src/screens/AddProductScreen.js
import * as ImagePicker from "expo-image-picker"; // Thư viện chọn ảnh
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { uploadImageToCloudinary } from "../services/cloudinaryService";
import { addProduct } from "../services/productService";

export default function AddProductScreen() {
  const router = useRouter();

  // Khai báo state
  const [tensp, setTensp] = useState("");
  const [loaisp, setLoaisp] = useState("");
  const [giasp, setGiasp] = useState("");
  const [imageUri, setImageUri] = useState(null);
  const [loading, setLoading] = useState(false);

  // Hàm mở thư viện ảnh (Đã fix lỗi cảnh báo Deprecated)
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"], // <-- Dùng mảng chuỗi theo chuẩn mới của Expo
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSaveClick = async () => {
    if (!tensp.trim() || !loaisp.trim() || !giasp.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    setLoading(true);
    let finalImageUrl = "";

    // Giống hệt logic bên file Edit: Nếu có ảnh thì up lên Cloudinary trước
    if (imageUri) {
      const uploadResult = await uploadImageToCloudinary(imageUri);
      if (uploadResult.success) {
        finalImageUrl = uploadResult.url; // Lấy link xịn
      } else {
        Alert.alert("Lỗi up ảnh", uploadResult.error);
        setLoading(false);
        return; // Dừng lại không lưu Firebase nếu up ảnh lỗi
      }
    }

    // Gom dữ liệu (Đã đồng bộ tên biến giasp giống file Edit)
    const newProduct = {
      tensp: tensp.trim(),
      loaisp: loaisp.trim(),
      giasp: giasp.trim(),
      hinhanh: finalImageUrl,
      ngaytao: new Date().toISOString(),
    };

    // Nhờ Service lưu lên Firebase
    const result = await addProduct(newProduct);
    setLoading(false);

    if (result.success) {
      Alert.alert("Thành công", "Đã thêm sản phẩm mới!");
      router.back();
    } else {
      Alert.alert("Lỗi", result.error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Thêm Sản Phẩm Mới</Text>

      {/* Khu vực chọn ảnh (Giống hệt file Edit) */}
      <TouchableOpacity onPress={pickImage} style={styles.imageContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <Text style={styles.imagePlaceholder}>+ Chọn hình ảnh</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Tên sản phẩm:</Text>
      <TextInput
        style={styles.input}
        placeholder="VD: Áo thun"
        value={tensp}
        onChangeText={setTensp}
      />

      <Text style={styles.label}>Loại sản phẩm:</Text>
      <TextInput
        style={styles.input}
        placeholder="VD: Quần áo"
        value={loaisp}
        onChangeText={setLoaisp}
      />

      <Text style={styles.label}>Giá sản phẩm:</Text>
      <TextInput
        style={styles.input}
        placeholder="VD: 150000"
        value={giasp}
        onChangeText={setGiasp}
        keyboardType="numeric"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSaveClick}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Lưu Sản Phẩm</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelBtn}
        onPress={() => router.back()}
        disabled={loading}
      >
        <Text style={styles.cancelText}>Hủy</Text>
      </TouchableOpacity>
    </View>
  );
}

// CSS giữ nguyên cấu trúc bo góc và màu sắc tương đồng
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  imageContainer: {
    height: 200,
    backgroundColor: "#e1e4e8",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#ccc",
    borderStyle: "dashed",
  },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  imagePlaceholder: { color: "#666", fontSize: 16, fontWeight: "500" },
  label: { fontSize: 16, marginBottom: 5, fontWeight: "500" },
  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  button: {
    backgroundColor: "#28a745", // Màu xanh lá cho nút Thêm mới
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  cancelBtn: { padding: 15, alignItems: "center" },
  cancelText: { color: "#666", fontSize: 16 },
});
