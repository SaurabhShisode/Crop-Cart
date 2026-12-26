export type Role = 'user' | 'farmer';

export type User = { id: string; name: string; email: string; role: Role; createdAt?: string };

export type Rating = { average: number; count: number };

export type Crop = {
  _id: string;
  name: string;
  type: string;
  price: number;
  /** What one unit is, such as "1 kg". */
  quantity: string;
  availability: string;
  image?: string;
  regionPincodes: string[];
  farmer: string;
  location?: { latitude: number; longitude: number };
  /** Units left, or null when the farmer is not counting. */
  stock?: number | null;
  farmerName?: string | null;
  rating?: Rating | null;
  previousPrice?: { price: number; at: string } | null;
  createdAt?: string;
};

export type Review = { _id: string; by: string; rating: number; text: string; at: string };

export type CropPage = Crop & {
  priceHistory: { price: number; at: string }[];
  farmerInfo: { id: string; name: string; since?: string; crops: number } | null;
  reviews: Review[];
};

export type FarmerShop = { id: string; name: string; since?: string; rating: Rating | null; crops: Crop[] };

export type OrderStep = 'placed' | 'packed' | 'on_the_way' | 'delivered';
export type OrderStatus = OrderStep | 'cancelled';

export type OrderItem = {
  cropId: string;
  name: string;
  price: number;
  quantity: string;
  quantityInCart: number;
  farmerId: string;
  status: OrderStep;
};

export type Order = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  note?: string;
  items: OrderItem[];
  total: number;
  tax: number;
  deliveryFee: number;
  deliveryTime: number;
  createdAt: string;
  fulfilledAt: string | null;
  cancelledAt?: string | null;
  status: OrderStatus;
};

/** A farmer sees only their own items, so there is no order total. */
export type FarmerOrder = Omit<Order, 'total' | 'tax' | 'deliveryFee'>;

export type Analytics = {
  lifetimeEarnings: number;
  lifetimeOrders: number;
  currentMonthEarnings: number;
  currentMonthOrders: number;
  lastMonthEarnings: number;
  lastMonthOrders: number;
  monthlyEarnings: number[];
  monthlyOrders: number[];
  weeklyLabels: string[];
  weeklyEarnings: number[];
  weeklyOrders: number[];
  topCrops: { _id: string; cropName: string; totalSold: number; earnings: number }[];
  revenueByType: Record<string, number>;
};
