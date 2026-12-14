import {
  useEffect,
  useRef,
} from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  getItemPrice,
  type Variant,
} from "../data/products";
import { useCart } from "../context/CartContext";
import { useDisabledItems } from "../context/DisabledItemsContext";
import { belongsToMainRestaurant } from "../utils/restaurant";
import HomeDeliveryOnlyTag from "./HomeDeliveryOnlyTag";
import Sheet from "./Sheet";
import type { FlowerProduct } from "./FlowerMenuSection";

interface Props {
  visible: boolean;
  items: FlowerProduct[];
  focusItemId?: string | null;
  onClose: () => void;
}

function FlowerGridCard({
  item,
  onLayout,
}: {
  item: FlowerProduct;
  onLayout?: (y: number) => void;
}) {
  const { addItem, decrement, getItemQuantity } = useCart();
  const { isItemDisabled } = useDisabledItems("");
  const { category, product } = item;
  const variants = product.variants?.length ? product.variants : undefined;

  const addVariant = (variant: Variant) => {
    const cartId = `${product.id}:${variant.id}`;
    if (isItemDisabled(cartId)) return;
    addItem(
      {
        ...product,
        id: cartId,
        name: `${product.name} · ${variant.name}`,
        price: variant.price,
      },
      category,
      1
    );
  };

  const quantity = variants
    ? variants.reduce(
        (sum, variant) => sum + getItemQuantity(`${product.id}:${variant.id}`),
        0
      )
    : getItemQuantity(product.id);
  const outOfStock = variants
    ? variants.every((variant) => isItemDisabled(`${product.id}:${variant.id}`))
    : isItemDisabled(product.id);

  return (
    <View
      onLayout={(event) => onLayout?.(event.nativeEvent.layout.y)}
      className="bg-white/90 rounded-3xl border border-white/80 overflow-hidden mb-3"
      style={{
        width: "48.5%",
        shadowColor: "#78716C",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <View
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: 1,
          backgroundColor: "#F5F5F4",
        }}
      >
        <Image
          source={product.image ?? category.image}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
        {quantity > 0 && (
          <View className="absolute top-2 right-2 bg-emerald-500 rounded-full min-w-6 h-6 px-1 items-center justify-center border-2 border-white">
            <Text className="text-white text-[11px] font-sans-bold">
              {quantity}
            </Text>
          </View>
        )}
        {outOfStock && (
          <View className="absolute bottom-2 left-2 bg-red-600 rounded-full px-2.5 py-1">
            <Text className="text-white text-[9px] font-sans-bold tracking-wide">
              OUT OF STOCK
            </Text>
          </View>
        )}
      </View>

      <View className="p-2.5">
        <Text
          className="text-[13px] font-sans-bold text-stone-900"
          numberOfLines={2}
        >
          {product.name}
        </Text>
        <Text
          className="text-[10px] text-stone-500 font-sans-medium mt-0.5"
          numberOfLines={1}
        >
          {category.name}
        </Text>

        {!belongsToMainRestaurant(product) && (
          <HomeDeliveryOnlyTag className="mt-1" />
        )}

        {variants ? (
          <View className="mt-2">
            <Text className="text-[9px] font-sans-extrabold uppercase tracking-wider text-stone-500 mb-1">
              {product.variantLabel ?? "Choose a size"}
            </Text>
            {variants.map((variant) => {
              const cartId = `${product.id}:${variant.id}`;
              const variantQuantity = getItemQuantity(cartId);
              const variantOutOfStock = isItemDisabled(cartId);
              return (
                <View
                  key={variant.id}
                  className="flex-row items-center justify-between py-1"
                >
                  <View className="flex-1 pr-1">
                    <Text
                      className="text-[11px] font-sans-semibold text-stone-800"
                      numberOfLines={1}
                    >
                      {variant.name}
                    </Text>
                    <Text className="text-[11px] font-sans-bold text-orange-600">
                      ₹{variant.price}
                    </Text>
                  </View>
                  <VariantControl
                    quantity={variantQuantity}
                    disabled={variantOutOfStock}
                    onIncrease={() => addVariant(variant)}
                    onDecrease={() => decrement(cartId)}
                  />
                </View>
              );
            })}
          </View>
        ) : (
          <View className="mt-2">
            <Text className="text-[15px] font-sans-extrabold text-orange-600">
              ₹{getItemPrice(product)}
            </Text>
            {outOfStock && quantity === 0 ? (
              <View className="mt-1.5 rounded-full bg-red-50 border border-red-200 py-1.5 items-center">
                <Text className="text-[10px] font-sans-bold text-red-600">
                  OUT OF STOCK
                </Text>
              </View>
            ) : quantity === 0 ? (
              <Pressable
                onPress={() => addItem(product, category, 1)}
                className="mt-1.5 rounded-full bg-orange-600 py-2 flex-row items-center justify-center gap-1 active:opacity-80"
                accessibilityLabel={`Add ${product.name} to cart`}
              >
                <Ionicons name="add" size={15} color="white" />
                <Text className="text-white text-[12px] font-sans-bold">
                  Add to cart
                </Text>
              </Pressable>
            ) : (
              <View className="mt-1.5 rounded-full bg-orange-50 border border-orange-200 py-1 px-1 flex-row items-center justify-between">
                <Pressable
                  onPress={() => decrement(product.id)}
                  className="w-7 h-7 rounded-full bg-white items-center justify-center active:opacity-80"
                >
                  <Ionicons name="remove" size={15} color="#EA580C" />
                </Pressable>
                <Text className="text-[11px] font-sans-bold text-orange-700">
                  {quantity} in cart
                </Text>
                <Pressable
                  onPress={() => addItem(product, category, 1)}
                  className="w-7 h-7 rounded-full bg-orange-600 items-center justify-center active:opacity-80"
                >
                  <Ionicons name="add" size={15} color="white" />
                </Pressable>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

function VariantControl({
  quantity,
  onDecrease,
  onIncrease,
  disabled = false,
}: {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  disabled?: boolean;
}) {
  if (disabled && quantity === 0) {
    return (
      <Text className="text-[8px] font-sans-bold text-red-500">OUT</Text>
    );
  }

  if (quantity === 0) {
    return (
      <Pressable
        onPress={onIncrease}
        className="w-7 h-7 rounded-full border border-orange-500 items-center justify-center active:opacity-80"
      >
        <Ionicons name="add" size={14} color="#EA580C" />
      </Pressable>
    );
  }

  return (
    <View className="flex-row items-center gap-1">
      <Pressable
        onPress={onDecrease}
        className="w-6 h-6 rounded-full bg-stone-200 items-center justify-center"
      >
        <Ionicons name="remove" size={12} color="#374151" />
      </Pressable>
      <Text className="text-[11px] font-sans-bold text-stone-900 w-4 text-center">
        {quantity}
      </Text>
      <Pressable
        onPress={onIncrease}
        disabled={disabled}
        className={`w-6 h-6 rounded-full items-center justify-center ${
          disabled ? "bg-stone-300" : "bg-orange-600"
        }`}
      >
        <Ionicons name="add" size={12} color="white" />
      </Pressable>
    </View>
  );
}

export default function FlowerMenuSheet({
  visible,
  items,
  focusItemId,
  onClose,
}: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const offsetsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!visible) return;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const scrollToFocus = () => {
      if (!focusItemId) {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
        return;
      }
      const y = offsetsRef.current[focusItemId];
      if (y == null) return;
      scrollRef.current?.scrollTo({
        y: Math.max(0, y - 12),
        animated: true,
      });
    };

    if (focusItemId) {
      timers.push(setTimeout(scrollToFocus, 350));
      timers.push(setTimeout(scrollToFocus, 700));
    } else {
      timers.push(setTimeout(scrollToFocus, 0));
      timers.push(setTimeout(scrollToFocus, 350));
    }

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [focusItemId, items, visible]);

  if (items.length === 0) return null;

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      sheetClassName=""
      sheetStyle={{ maxHeight: "88%" }}
    >
      <View className="px-5 pt-2 pb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View className="w-11 h-11 rounded-2xl bg-pink-100 items-center justify-center">
            <Ionicons name="flower" size={22} color="#DB2777" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-sans-bold text-gray-900">
              Flowers
            </Text>
            <Text className="text-xs text-gray-500">
              {items.length} items · Tap add to cart
            </Text>
          </View>
        </View>
        <Pressable onPress={onClose} className="p-1">
          <Ionicons name="close" size={24} color="#6B7280" />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flexShrink: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          {items.map((item) => (
            <FlowerGridCard
              key={item.product.id}
              item={item}
              onLayout={(y) => {
                offsetsRef.current[item.product.id] = y;
              }}
            />
          ))}
        </View>
      </ScrollView>
    </Sheet>
  );
}
