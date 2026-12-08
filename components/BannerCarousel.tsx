import { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  getComboDiscountAmount,
  getComboItemCount,
  getComboOriginalPrice,
  getComboStartingPrice,
  type Combo,
} from "../data/products";
import {
  MAX_CONTENT_WIDTH,
  PAGE_PADDING,
} from "../utils/responsive";
import { useMenu } from "../context/MenuContext";
import { useDisabledItems } from "../context/DisabledItemsContext";
import { filterMainRestaurantOnly } from "../utils/restaurant";

const BANNER_MAX_WIDTH = 560;
const BANNER_HEIGHT = 190;

const BANNER_COLORS = [
  "#DC2626",
  "#2563EB",
  "#7C3AED",
  "#EA580C",
  "#16A34A",
  "#DB2777",
  "#0891B2",
];

interface Props {
  onComboPress?: (combo: Combo) => void;
  insideRestaurant?: boolean;
}

export default function BannerCarousel({ onComboPress, insideRestaurant }: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { combos } = useMenu();
  const { getComboAvailability, isComboHidden } = useDisabledItems("");
  const { width } = useWindowDimensions();
  const visibleCombos = useMemo(() => {
    const availableCombos = insideRestaurant
      ? filterMainRestaurantOnly(combos)
      : combos;
    return availableCombos.filter((combo) => !isComboHidden(combo.id));
  }, [combos, insideRestaurant, isComboHidden]);
  const bannerWidth = Math.min(
    Math.min(width, MAX_CONTENT_WIDTH) - PAGE_PADDING * 2,
    BANNER_MAX_WIDTH
  );

  useEffect(() => {
    if (visibleCombos.length === 0) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % visibleCombos.length;
        scrollRef.current?.scrollTo({
          x: next * (bannerWidth + 12),
          animated: true,
        });
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [bannerWidth, visibleCombos.length]);

  const onScroll = (e: any) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / (bannerWidth + 12));
    if (idx >= 0 && idx < visibleCombos.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <Animated.View entering={FadeInDown.duration(450).delay(140)}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={false}
        showsHorizontalScrollIndicator={false}
        snapToInterval={bannerWidth + 12}
        decelerationRate="fast"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: PAGE_PADDING }}
      >
        {visibleCombos.map((combo, index) => {
          const outOfStock = getComboAvailability(combo).outOfStock;
          return (
          <Pressable
            key={combo.id}
            onPress={() => onComboPress?.(combo)}
            className="mr-3"
            style={{
              width: bannerWidth,
              height: BANNER_HEIGHT,
              borderRadius: 24,
              overflow: "hidden",
              backgroundColor: "#292524",
              shadowColor: "#78716C",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            <Image
              source={combo.image}
              style={{ width: bannerWidth, height: BANNER_HEIGHT }}
              resizeMode="contain"
            />
            {outOfStock && (
              <View className="absolute top-3 left-3 bg-red-600 rounded-full px-3 py-1">
                <Text className="text-white text-[10px] font-sans-bold tracking-wide">
                  OUT OF STOCK
                </Text>
              </View>
            )}
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.72)"]}
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: "60%",
              }}
            />
            <BlurView
              intensity={70}
              tint="light"
              experimentalBlurMethod="dimezisBlurView"
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                borderRadius: 999,
                overflow: "hidden",
              }}
            >
              <View
                className="items-end px-3.5 py-1.5"
                style={{ backgroundColor: "rgba(255,255,255,0.6)" }}
              >
                {getComboOriginalPrice(combo) > getComboStartingPrice(combo) && (
                  <Text className="text-stone-500 text-[10px] font-sans-medium line-through">
                    ₹{getComboOriginalPrice(combo)}
                  </Text>
                )}
                <Text className="text-orange-600 text-base font-sans-extrabold">
                  ₹{getComboStartingPrice(combo)}
                </Text>
                {getComboDiscountAmount(combo) > 0 && (
                  <Text className="text-emerald-700 text-[9px] font-sans-bold">
                    ₹{getComboDiscountAmount(combo)} OFF
                  </Text>
                )}
              </View>
            </BlurView>
            <View
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                paddingVertical: 10,
                paddingHorizontal: 14,
              }}
            >
              <View className="flex-row items-center gap-2 mb-1">
                <View
                  className="rounded-full px-2 py-0.5"
                  style={{ backgroundColor: BANNER_COLORS[index % BANNER_COLORS.length] }}
                >
                  <Text className="text-white text-[9px] font-sans-bold">COMBO</Text>
                </View>
              </View>
              <Text
                className="text-white text-lg font-sans-extrabold"
                numberOfLines={1}
              >
                {combo.name}
              </Text>
              <Text
                className="text-white/90 text-xs mt-0.5 font-sans-medium"
                numberOfLines={1}
              >
                {combo.description}
                {getComboItemCount(combo) > 0
                  ? ` · ${getComboItemCount(combo)} items`
                  : ""}
              </Text>
            </View>
          </Pressable>
          );
        })}
      </ScrollView>

      {/* Dots */}
      <View className="flex-row justify-center mt-3 gap-1.5">
        {visibleCombos.map((_, i) => (
          <View
            key={i}
            className={`h-1.5 rounded-full ${
              i === activeIndex ? "w-5 bg-orange-600" : "w-1.5 bg-stone-300"
            }`}
          />
        ))}
      </View>
    </Animated.View>
  );
}
