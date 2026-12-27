export type Language = 'ar' | 'en';
export type BodyType = 'hypercar' | 'coupe' | 'gt' | 'suv' | 'sedan' | 'roadster';
export type FuelType = 'Electric' | 'Hybrid' | 'Petrol';
export type Drivetrain = 'AWD' | 'RWD' | 'FWD';
export type PaintFinish = 'metallic' | 'matte' | 'satin' | 'gloss';
export type ShowroomEnv = 'studio' | 'city' | 'desert' | 'track';
export type GarageTheme = 'obsidian' | 'titanium' | 'cobalt';

export interface CarColor {
  id: string;
  nameEn: string;
  nameAr: string;
  hex: string;
  finish: PaintFinish;
  price: number;
}

export interface CarDimensions {
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  nameEn: string;
  nameAr: string;
  taglineEn: string;
  taglineAr: string;
  descriptionEn: string;
  descriptionAr: string;
  year: number;
  price: number;
  currency: string;
  bodyType: BodyType;
  cylinders: number;
  horsepower: number;
  torqueNm: number;
  acceleration0_100: number;
  topSpeedKmh: number;
  weightKg: number;
  fuelConsumption: string;
  batteryRangeKm: number;
  drivetrain: Drivetrain;
  fuelType: FuelType;
  transmission: string;
  dimensions: CarDimensions;
  featuresEn: string[];
  featuresAr: string[];
  colors: CarColor[];
  imageUrl: string;
  galleryUrls: string[];
  model3dUrl: string | null;
  model3dStyle: BodyType;
  featured: boolean;
  viewsCount: number;
  favoritesCount: number;
  isPublished: boolean;
  createdAt?: string;
}

export interface SavedConfig {
  id: string;
  userId: string;
  carId: string;
  title: string;
  paintColor: string;
  paintFinish: PaintFinish;
  wheelType: string;
  caliperColor: string;
  seatColor: string;
  interiorTrim: string;
  environment: ShowroomEnv;
  selectedOptions: string[];
  totalPrice: number;
  shareSlug: string;
  createdAt: string;
}

export interface SavedComparison {
  id: string;
  userId: string;
  title: string;
  carIds: string[];
  createdAt: string;
}

export interface DreamCarItem {
  id: string;
  userId: string;
  carId: string;
  note: string;
  priority: number;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  preferredLanguage: Language;
  garageTheme: GarageTheme;
  isAdmin: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  carId: string | null;
  status: 'new' | 'read' | 'replied' | 'archived';
  createdAt: string;
}

export interface ConfigOptionItem {
  id: string;
  category: 'wheel' | 'caliper' | 'seat' | 'trim' | 'addon';
  nameEn: string;
  nameAr: string;
  hex?: string;
  price: number;
}
