// src/screens/EditProductScreen.js
import * as ImagePicker from "expo-image-picker"; // Thư viện chọn ảnh
import { useLocalSearchParams, useRouter } from "expo-router"; // Lấy hook để nhận dữ liệu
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
import { updateProduct } from "../services/productService";

export default function EditProductScreen() {
  const router = useRouter();
  // Nhận chuỗi JSON dữ liệu truyền từ màn hình Danh sách sang
  const { productData } = useLocalSearchParams();
  const product = productData ? JSON.parse(productData) : null;

  // Cài đặt giá trị ban đầu là dữ liệu cũ của sản phẩm
  const [tensp, setTensp] = useState(product?.tensp || "");
  const [loaisp, setLoaisp] = useState(product?.loaisp || "");
  const [giasp, setGiasp] = useState(product?.giasp || "");
  const [imageUri, setImageUri] = useState(product?.hinhanh || null); // Chứa link ảnh hoặc đường dẫn file ảnh vừa chọn
  const [loading, setLoading] = useState(false);

  // Hàm mở thư viện ảnh
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // Chỉ chọn ảnh
      allowsEditing: true, // Cho phép cắt ảnh
      aspect: [4, 3], // Tỉ lệ khung hình
      quality: 0.5, // Giảm chất lượng xuống tí cho nhẹ app
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri); // Lưu đường dẫn ảnh vào state
    }
  };

  const handleUpdateClick = async () => {
    if (!tensp.trim() || !loaisp.trim() || !giasp.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    setLoading(true);
    let finalImageUrl = product.hinhanh || ""; // Mặc định giữ nguyên ảnh cũ

    // Nếu imageUri là đường dẫn cục bộ (file://...) nghĩa là người dùng vừa chọn ảnh mới
    // Thì ta phải up nó lên Cloudinary trước
    if (imageUri && imageUri.startsWith("file://")) {
      const uploadResult = await uploadImageToCloudinary(imageUri);
      if (uploadResult.success) {
        finalImageUrl = uploadResult.url; // Lấy link xịn từ Cloudinary
      } else {
        Alert.alert("Lỗi", uploadResult.error);
        setLoading(false);
        return;
      }
    }

    // Gom dữ liệu cập nhật
    const updatedData = {
      tensp: tensp.trim(),
      loaisp: loaisp.trim(),
      giasp: giasp.trim(),
      hinhanh: finalImageUrl, // Lưu link ảnh vào database
    };

    // Nhờ Service cập nhật lên Firebase
    const result = await updateProduct(product.id, updatedData);
    setLoading(false);

    if (result.success) {
      Alert.alert("Thành công", "Đã cập nhật sản phẩm!");
      router.back();
    } else {
      Alert.alert("Lỗi", result.error);
    }
  };

  if (!product) return <Text>Lỗi không tìm thấy sản phẩm!</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sửa Sản Phẩm</Text>

      {/* Khu vực chọn ảnh */}
      <TouchableOpacity onPress={pickImage} style={styles.imageContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <Text style={styles.imagePlaceholder}>+ Chọn hình ảnh</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Tên sản phẩm:</Text>
      <TextInput style={styles.input} value={tensp} onChangeText={setTensp} />

      <Text style={styles.label}>Loại sản phẩm:</Text>
      <TextInput style={styles.input} value={loaisp} onChangeText={setLoaisp} />

      <Text style={styles.label}>Giá sản phẩm:</Text>
      <TextInput
        style={styles.input}
        value={giasp}
        onChangeText={setGiasp}
        keyboardType="numeric"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleUpdateClick}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Lưu Thay Đổi</Text>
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
  },
  image: { width: "100%", height: "100%" },
  imagePlaceholder: { color: "#666", fontSize: 16 },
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
    backgroundColor: "#FF8C00",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  cancelBtn: { padding: 15, alignItems: "center" },
  cancelText: { color: "#666", fontSize: 16 },
});
