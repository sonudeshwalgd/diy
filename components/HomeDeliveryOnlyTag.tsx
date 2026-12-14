import { Text, View } from "react-native";

export default function HomeDeliveryOnlyTag({
  className = "",
}: {
  className?: string;
}) {
  return (
    <View
      className={`self-start rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 ${className}`}
    >
      <Text className="text-[9px] font-sans-bold text-indigo-700">
        Home Delivery Only
      </Text>
    </View>
  );
}
