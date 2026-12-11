import type { ImageSourcePropType } from "react-native";

const flowerItemImages: Record<string, ImageSourcePropType> = {
  "flowers--img-1911": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1911.jpg"),
  "flowers--img-1912": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1912.jpg"),
  "flowers--img-1913": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1913.jpg"),
  "flowers--img-1915": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1915.jpg"),
  "flowers--img-1916": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1916.jpg"),
  "flowers--img-1917": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1917.jpg"),
  "flowers--img-1918": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1918.jpg"),
  "flowers--img-1919": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1919.png"),
  "flowers--img-1920": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1920.png"),
  "flowers--img-1921": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1921.png"),
  "flowers--img-1922": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1922.png"),
  "flowers--img-1923": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1923.png"),
  "flowers--img-1924": require("../assets/bamboocza_ivory_food_images/flowers/IMG_1924.png"),
};

export const getFlowerItemImage = (
  itemId: string
): ImageSourcePropType | undefined => flowerItemImages[itemId];
