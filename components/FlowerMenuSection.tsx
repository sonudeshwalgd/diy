import { useEffect, useMemo, useRef } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { type Category, type Subcategory } from "../data/products";
import { useDisabledItems } from "../context/DisabledItemsContext";

export interface FlowerProduct {
  category: Category;
  product: Subcategory;
}

interface Props {
  items: FlowerProduct[];
  showAllEnabled?: boolean;
  onShowAll: () => void;
  onSelectItem: (item: FlowerProduct) => void;
}

const CARD_WIDTH = 150;
const CARD_GAP = 12;
const EDGE_PADDING = 16;
const COPIES = 2;
const TICK_MS = 30;
const SPEED = 1.2;

function FlowerCard({
  item,
  onPress,
  disabled = false,
}: {
  item: FlowerProduct;
  onPress: (item: FlowerProduct) => void;
  disabled?: boolean;
}) {
  const { isItemDisabled } = useDisabledItems("");
  const { category, product } = item;
  const variants = product.variants?.length ? product.variants : undefined;
  const outOfStock = variants
    ? variants.every((variant) => isItemDisabled(`${product.id}:${variant.id}`))
    : isItemDisabled(product.id);

  return (
    <Pressable
      onPress={() => onPress(item)}
      disabled={disabled}
      className={`bg-white/90 rounded-2xl border border-white/80 overflow-hidden${
        disabled ? "" : " active:opacity-90"
      }`}
      style={{
        width: CARD_WIDTH,
        marginRight: CARD_GAP,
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
          height: CARD_WIDTH,
          backgroundColor: "#F5F5F4",
        }}
      >
        <Image
          source={product.image ?? category.image}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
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
          numberOfLines={1}
        >
          {product.name}
        </Text>
      </View>
    </Pressable>
  );
}

export default function FlowerMenuSection({
  items,
  showAllEnabled = true,
  onShowAll,
  onSelectItem,
}: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const viewportWidthRef = useRef(0);

  const loopItems = useMemo(
    () => Array.from({ length: COPIES }, () => items).flat(),
    [items]
  );

  useEffect(() => {
    offsetRef.current = 0;
    scrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [items.length]);

  useEffect(() => {
    if (items.length === 0) return;

    const setWidth = items.length * (CARD_WIDTH + CARD_GAP);
    const timer = setInterval(() => {
      if (pausedRef.current) return;
      if (!setWidth || setWidth <= viewportWidthRef.current) return;

      let next = offsetRef.current + SPEED;
      if (next >= setWidth) next -= setWidth;
      offsetRef.current = next;
      scrollRef.current?.scrollTo({ x: next, animated: false });
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [items.length]);

  useEffect(
    () => () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    },
    []
  );

  if (items.length === 0) return null;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    if (pausedRef.current) {
      offsetRef.current = x;
      return;
    }
    // Sync only on large, user-driven jumps (e.g. wheel/trackpad on web).
    if (Math.abs(x - offsetRef.current) > SPEED * 6) {
      offsetRef.current = x;
    }
  };

  const scheduleResume = (delay: number) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      const setWidth = items.length * (CARD_WIDTH + CARD_GAP);
      if (setWidth > 0) {
        let x = offsetRef.current % setWidth;
        if (x < 0) x += setWidth;
        offsetRef.current = x;
        scrollRef.current?.scrollTo({ x, animated: false });
      }
      pausedRef.current = false;
    }, delay);
  };

  const handleBeginDrag = () => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  return (
    <View className="mt-4 mb-4">
      <View className="px-4 mb-3 flex-row items-center gap-2">
        <View className="w-6 h-6 rounded-full bg-pink-100 items-center justify-center">
          <Ionicons name="flower" size={13} color="#DB2777" />
        </View>
        <View className="flex-1">
          <Text className="text-lg font-sans-extrabold text-stone-900 tracking-tight">
            Flowers
          </Text>
          <Text className="text-[11px] text-stone-500 font-sans-medium">
            Fresh blooms · handpicked for you
          </Text>
        </View>
        {showAllEnabled ? (
          <Pressable
            onPress={onShowAll}
            className="flex-row items-center gap-1 bg-pink-50 border border-pink-200 rounded-full px-3 py-1.5 active:opacity-80"
            accessibilityLabel="Show all flowers"
          >
            <Text className="text-[11px] font-sans-bold text-pink-700">
              Show all
            </Text>
            <Ionicons name="chevron-down" size={12} color="#BE185D" />
          </Pressable>
        ) : (
          <View className="bg-stone-100 border border-stone-200 rounded-full px-2 py-1">
            <Text className="text-[9px] font-sans-bold uppercase tracking-wide text-stone-500">
              Coming Soon
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(event) => {
          viewportWidthRef.current = event.nativeEvent.layout.width;
        }}
        onScrollBeginDrag={handleBeginDrag}
        onScroll={handleScroll}
        onScrollEndDrag={() => scheduleResume(1000)}
        onMomentumScrollEnd={() => scheduleResume(150)}
        contentContainerStyle={{
          paddingLeft: EDGE_PADDING,
          paddingRight: EDGE_PADDING,
        }}
      >
        {loopItems.map((item, index) => (
          <FlowerCard
            key={`${item.product.id}-${index}`}
            item={item}
            onPress={onSelectItem}
            disabled={!showAllEnabled}
          />
        ))}
      </ScrollView>
    </View>
  );
}
