// app/_layout.tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    // Dùng Stack để các màn hình xếp chồng lên nhau, ẩn cái Header mặc định đi
    <Stack screenOptions={{ headerShown: false }}>
      {/* Khai báo tất cả các trang có trong app của bạn */}
      <Stack.Screen name="index" />
      <Stack.Screen name="product-list" />
      <Stack.Screen name="add-product" />
      <Stack.Screen name="edit-product" />
    </Stack>
  );
}
