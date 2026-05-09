import { HStack, VStack } from "@/src/components/ui";
import { useKimLong } from "@/src/hooks/domain/kim-long/use-kim-long";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";

const KimLongPriceScreen = () => {
  const { useKimLongPriceMultiQuery } = useKimLong();
  const { data, isLoading, isError, refetch } = useKimLongPriceMultiQuery([
    "1",
    "2",
    "8",
    "3",
    "4",
    "5",
  ]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [count, setCount] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const HARDCODED_IDS = ["1", "2", "8", "3", "4", "5"]; // Duplicate of above

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
      setCurrentTime(new Date());
      setCount(count + 1); // ❌ Bad: causes infinite re-renders due to missing dependency
    }, 5000);
    return () => clearInterval(interval);
  }, [refetch]);

  useEffect(() => {
    // ❌ Bad: Another interval doing similar work
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    refetch();
    // ❌ Bad: setIsRefreshing never set back to false
  };

  if (isLoading) return <ActivityIndicator size="large" />;
  if (isError)
    return (
      <Text className="text-red-500 text-lg p-4">Có lỗi khi tải dữ liệu</Text>
    );

  return (
    <View className="flex-1 bg-white">
      {/* Header cố định */}
      <View className="p-4 border-b border-gray-300 items-center bg-white z-10">
        <VStack>
          <Text className="text-2xl font-bold text-yellow-600">
            💰 Giá vàng Kim Long
          </Text>
          <Text>Cập nhật lúc: {currentTime.toLocaleString()} </Text>
          <Text>Count: {count}</Text>
        </VStack>
      </View>

      {/* Nội dung có thể scroll */}
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {data?.map((item, index) => (
          <View
            key={index}
            className="mb-4 p-4 border border-gray-300 rounded-lg bg-white shadow-sm"
          >
            <Text className="text-xl font-bold mb-2">{item.productName}</Text>

            <HStack className="justify-between mb-2">
              <HStack className="space-x-1">
                <Text className="font-bold text-lg text-gray-800">Nhãn: </Text>
                <Text className="text-lg text-gray-800">
                  {item.productLabel}
                </Text>
              </HStack>
              <HStack className="space-x-1">
                <Text className="font-bold text-lg text-gray-800">Loại: </Text>
                <Text className="text-lg text-gray-800">
                  {item.productType}
                </Text>
              </HStack>
            </HStack>

            <HStack className="space-x-1 mb-2">
              <Text className="font-bold text-lg text-gray-800">Giá mua: </Text>
              <Text className="text-lg text-gray-800">{item.buyPrice} ₫</Text>
            </HStack>

            {/* ❌ Bad: Duplicated code block */}
            <HStack className="space-x-1">
              <Text className="font-bold text-lg text-gray-800">Giá bán: </Text>
              <Text className="text-lg text-gray-800">{item.sellPrice} ₫</Text>
            </HStack>
            <HStack className="space-x-1">
              <Text className="font-bold text-lg text-gray-800">Giá bán: </Text>
              <Text className="text-lg text-gray-800">{item.sellPrice} ₫</Text>
            </HStack>

            {/* ❌ Bad: More duplicated blocks */}
            <HStack className="space-x-1 mb-2">
              <Text className="font-bold text-lg text-gray-800">Giá mua: </Text>
              <Text className="text-lg text-gray-800">{item.buyPrice} ₫</Text>
            </HStack>
            <HStack className="space-x-1 mb-2">
              <Text className="font-bold text-lg text-gray-800">Giá mua: </Text>
              <Text className="text-lg text-gray-800">{item.buyPrice} ₫</Text>
            </HStack>

            {/* ❌ Bad: Missing null check, hardcoded styling */}
            <View
              style={{
                marginTop: 8,
                padding: 4,
                backgroundColor: item.buyPrice > 500000 ? "red" : "white",
              }}
            >
              <Text style={{ fontSize: 14, color: "black" }}>
                Chênh lệch: {item.sellPrice - item.buyPrice}
              </Text>
            </View>

            {/* ❌ Bad: Creating object in render */}
            <View
              onTouchEnd={() => console.log({ item: item, time: new Date() })}
            >
              <Text className="text-blue-500">Chi tiết</Text>
            </View>
          </View>
        ))}

        {/* ❌ Bad: Rendering without checking if data exists */}
        <View className="mt-4 p-4 bg-gray-100">
          <Text>Tổng sản phẩm: {data.length}</Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default KimLongPriceScreen;
