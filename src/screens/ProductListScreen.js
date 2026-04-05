// src/screens/ProductListScreen.js
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar"; // <-- Import Component SearchBar
import { logoutUser } from "../services/authServices";
import { deleteProduct, subscribeToProducts } from "../services/productService";

export default function ProductListScreen() {
  const router = useRouter();

  // 1. STATE
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);

  // Lắng nghe dữ liệu Firebase
  useEffect(() => {
    const unsubscribe = subscribeToProducts(
      (data) => {
        setProducts(data);
        setFilteredProducts(data);
        setLoading(false);
      },
      (error) => {
        Alert.alert("Lỗi", "Không thể tải dữ liệu sản phẩm");
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, []);

  // 2. LOGIC TÌM KIẾM
  useEffect(() => {
    if (!searchText.trim()) {
      setFilteredProducts(products);
    } else {
      const lowercasedFilter = searchText.toLowerCase();
      const filteredData = products.filter((item) => {
        const matchName = item.tensp?.toLowerCase().includes(lowercasedFilter);
        const matchType = item.loaisp?.toLowerCase().includes(lowercasedFilter);
        return matchName || matchType;
      });
      setFilteredProducts(filteredData);
    }
  }, [searchText, products]);

  // CÁC HÀM XỬ LÝ SỰ KIỆN
  const handleDeleteClick = (item) => {
    Alert.alert("Xác nhận", `Bạn có chắc muốn xóa "${item.tensp}"?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          const result = await deleteProduct(item.id);
          if (!result.success) Alert.alert("Lỗi", result.error);
        },
      },
    ]);
  };

  const handleLogoutClick = async () => {
    await logoutUser();
    router.replace("/");
  };

  const handleEditClick = (item) => {
    router.push({
      pathname: "/edit-product",
      params: { productData: JSON.stringify(item) },
    });
  };

  const renderItem = ({ item }) => (
    <ProductCard
      product={item}
      onEdit={handleEditClick}
      onDelete={handleDeleteClick}
    />
  );

  if (loading) {
    return (
      <ActivityIndicator size="large" color="#6633ee" style={{ flex: 1 }} />
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Kho Sản Phẩm</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogoutClick}>
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      {/* 3. THANH TÌM KIẾM (Đã dùng Component) */}
      <SearchBar
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Tìm kiếm tên hoặc loại sản phẩm..."
      />

      {/* Danh sách Sản phẩm */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40, color: "#666" }}>
            {searchText
              ? "Không tìm thấy sản phẩm nào!"
              : "Chưa có sản phẩm nào!"}
          </Text>
        }
      />

      {/* Nút Thêm mới */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/add-product")}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

// 4. CSS (Đã xóa hết các class của SearchBar)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", paddingTop: 40 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  title: { fontSize: 20, fontWeight: "bold" },
  logoutBtn: { padding: 8, backgroundColor: "#ff4444", borderRadius: 5 },
  logoutText: { color: "#fff", fontWeight: "bold" },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    backgroundColor: "#6633ee",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  fabText: { fontSize: 30, color: "#fff", fontWeight: "bold", marginTop: -3 },
});
