// src/components/ProductCard.js
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// Component này nhận vào 3 "lệnh" từ màn hình cha (gọi là props):
// 1. product: Chứa dữ liệu của 1 sản phẩm
// 2. onEdit: Hàm sẽ chạy khi bấm nút Sửa
// 3. onDelete: Hàm sẽ chạy khi bấm nút Xóa
export default function ProductCard({ product, onEdit, onDelete }) {
  return (
    <View style={styles.card}>
      {/* 1. HIỂN THỊ ẢNH */}
      {product.hinhanh ? (
        <Image source={{ uri: product.hinhanh }} style={styles.productImage} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imagePlaceholderText}>Trống</Text>
        </View>
      )}

      {/* 2. THÔNG TIN SẢN PHẨM */}
      <View style={{ flex: 1 }}>
        <Text style={styles.productName} numberOfLines={1}>
          {product.tensp || "Sản phẩm chưa có tên"}
        </Text>
        <Text style={styles.productType}>
          Loại: {product.loaisp || "Chưa phân loại"}
        </Text>
        <Text style={styles.productPrice}>
          Giá:{" "}
          {product.giasp
            ? `${product.giasp.toLocaleString("vi-VN")} đ`
            : "Chưa có giá"}
        </Text>
      </View>

      {/* 3. CÁC NÚT THAO TÁC */}
      <View style={styles.actionButtons}>
        {/* Khi bấm nút, ta gọi cái hàm onEdit và nhét dữ liệu sản phẩm vào để báo lên cho Cha */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor: "#007bff", marginBottom: 8 },
          ]}
          onPress={() => onEdit(product)}
        >
          <Text style={styles.actionText}>Sửa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#ff4444" }]}
          onPress={() => onDelete(product)}
        >
          <Text style={styles.actionText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Bê toàn bộ CSS liên quan đến cái Thẻ qua đây để file màn hình chính đỡ chật chội
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 15,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: "#f0f0f0",
  },
  imagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: "#e1e4e8",
    justifyContent: "center",
    alignItems: "center",
  },
  imagePlaceholderText: {
    color: "#888",
    fontSize: 12,
  },
  productName: { fontSize: 16, fontWeight: "bold", color: "#333" },
  productType: { color: "#666", marginTop: 4, fontSize: 13 },
  productPrice: {
    color: "#35e54cff",
    marginTop: 4,
    fontWeight: "600",
    fontSize: 14,
  },
  actionButtons: {
    marginLeft: 10,
  },
  actionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    minWidth: 55,
    alignItems: "center",
  },
  actionText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
});
