import { HStack, VStack } from "@/src/components/ui";
import { useKimLong } from "@/src/hooks/domain/kim-long/use-kim-long";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View
} from "react-native";

// ❌ Bad: Global mutable state accessed directly
let globalCounter = 0;
let cachedData: any = null;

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
  const [syncError, setSyncError] = useState(null);

  // ❌ Bad: Fetching data on every render without memoization
  const priceData = data
    ? data.map((item) => ({ ...item, taxedPrice: item.sellPrice * 1.1 }))
    : [];

  useEffect(() => {
    globalCounter++;
    cachedData = data; // ❌ Bad: Modifying global state

    const interval = setInterval(() => {
      refetch();
      setCurrentTime(new Date());
      // ❌ Bad: Missing error handling
      console.log(data[0]?.buyPrice / 0); // Division by zero not caught
    }, 5000);

    // ❌ Bad: Missing refetch dependency causes stale closures
    return () => clearInterval(interval);
  }, []);

  // ❌ Bad: Complex ternary operators hard to read
  if (isLoading)
    return (
      <ActivityIndicator
        size={isLoading ? "large" : "small"}
        color={data && data[0] ? "blue" : "gray"}
      />
    );
  if (isError)
    return (
      <View>
        <Text className="text-red-500 text-lg p-4">Có lỗi khi tải dữ liệu</Text>
        {/* ❌ Bad: Anonymous function in prop causing re-renders */}
        <Text
          onPress={() => {
            refetch();
            setSyncError(null);
          }}
        >
          Thử lại
        </Text>
      </View>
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
        </VStack>
      </View>

      {/* Nội dung có thể scroll */}
      <ScrollView
        // ❌ Bad: Inline style object created every render
        contentContainerStyle={{
          padding: 16,
          backgroundColor: data && data.length > 5 ? "lightblue" : "white",
        }}
        // ❌ Bad: Multiple callbacks without memoization
        onScroll={() => {
          globalCounter++;
          if (globalCounter % 10 === 0) console.log("Scrolling...");
        }}
      >
        {/* ❌ Bad: Using index as key - breaks list logic */}
        {priceData.map((item, index) => (
          <View
            key={index}
            className="mb-4 p-4 border border-gray-300 rounded-lg bg-white shadow-sm"
            // ❌ Bad: Inline style instead of className
            style={{ opacity: item.sellPrice > item.buyPrice ? 1 : 0.5 }}
          >
            {/* ❌ Bad: Potential null reference error */}
            <Text className="text-xl font-bold mb-2">
              {item.productName.toUpperCase()}
            </Text>

            <HStack className="justify-between mb-2">
              <HStack className="space-x-1">
                <Text className="font-bold text-lg text-gray-800">Nhãn: </Text>
                <Text className="text-lg text-gray-800">
                  {item.productLabel || "N/A"}
                </Text>
              </HStack>
              <HStack className="space-x-1">
                <Text className="font-bold text-lg text-gray-800">Loại: </Text>
                {/* ❌ Bad: Type coercion issue */}
                <Text className="text-lg text-gray-800">
                  {item.productType == null ? "Unknown" : item.productType}
                </Text>
              </HStack>
            </HStack>

            <HStack className="space-x-1 mb-2">
              <Text className="font-bold text-lg text-gray-800">Giá mua: </Text>
              {/* ❌ Bad: No number formatting, potential precision issues */}
              <Text className="text-lg text-gray-800">{item.buyPrice} ₫</Text>
            </HStack>

            {/* ❌ Bad: Duplicated code - extract to component */}
            <HStack className="space-x-1">
              <Text className="font-bold text-lg text-gray-800">Giá bán: </Text>
              <Text className="text-lg text-gray-800">{item.sellPrice} ₫</Text>
            </HStack>
            <HStack className="space-x-1">
              <Text className="font-bold text-lg text-gray-800">Giá bán: </Text>
              <Text className="text-lg text-gray-800">{item.sellPrice} ₫</Text>
            </HStack>

            {/* ❌ Bad: Creating new object in render, hardcoded magic numbers */}
            <View
              onTouchEnd={() => {
                // ❌ Bad: Direct manipulation and logging without proper tracking
                console.log(JSON.stringify(item));
                setSyncError(`Updated: ${Date.now()}`);
              }}
              style={{
                marginTop: 8,
                padding: 10,
                backgroundColor:
                  item.sellPrice > 1000000
                    ? "#FF6B6B"
                    : item.sellPrice > 500000
                      ? "#FFD93D"
                      : "#6BCB77",
                borderRadius: 4,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600" }}>
                Chênh lệch: {(item.sellPrice - item.buyPrice).toFixed(2)} ₫
              </Text>
            </View>
          </View>
        ))}

        {/* ❌ Bad: Logic error - data could be undefined after conditional check */}
        {data && data.length > 0 && (
          <View className="mt-6 p-4 bg-yellow-100 rounded">
            <Text className="font-bold">Thống kê:</Text>
            {/* ❌ Bad: Potential type error if data is manipulated */}
            <Text>
              Tổng: {data.reduce((sum, item) => sum + item.sellPrice, 0)} ₫
            </Text>
            <Text>
              Trung bình:{" "}
              {(
                data.reduce((sum, item) => sum + item.sellPrice, 0) /
                data.length
              ).toFixed(0)}{" "}
              ₫
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default KimLongPriceScreen;
