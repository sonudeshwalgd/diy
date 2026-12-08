export const MAIN_RESTAURANT_ID = "diy-main";

type RestaurantTagged = {
  restaurant?: string;
  restaurantId?: string;
};

export const belongsToMainRestaurant = (item: RestaurantTagged): boolean =>
  (item.restaurantId ?? item.restaurant ?? MAIN_RESTAURANT_ID) ===
  MAIN_RESTAURANT_ID;

export const filterMainRestaurantOnly = <T extends RestaurantTagged>(
  items: T[]
): T[] => items.filter(belongsToMainRestaurant);
