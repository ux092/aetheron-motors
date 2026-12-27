import { createClient } from '@supabase/supabase-js';
import type { Car, ContactMessage, DreamCarItem, SavedComparison, SavedConfig } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

/* Mapping helpers between Postgres snake_case and TypeScript camelCase */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapDbCarToCar(row: any): Car {
  return {
    id: row.id,
    brand: row.brand,
    model: row.model,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    taglineEn: row.tagline_en ?? '',
    taglineAr: row.tagline_ar ?? '',
    descriptionEn: row.description_en ?? '',
    descriptionAr: row.description_ar ?? '',
    year: Number(row.year),
    price: Number(row.price),
    currency: row.currency ?? 'USD',
    bodyType: row.body_type,
    cylinders: Number(row.cylinders ?? 0),
    horsepower: Number(row.horsepower),
    torqueNm: Number(row.torque_nm),
    acceleration0_100: Number(row.acceleration_0_100),
    topSpeedKmh: Number(row.top_speed_kmh),
    weightKg: Number(row.weight_kg),
    fuelConsumption: row.fuel_consumption ?? '0 L/100km',
    batteryRangeKm: Number(row.battery_range_km ?? 0),
    drivetrain: row.drivetrain,
    fuelType: row.fuel_type,
    transmission: row.transmission,
    dimensions: row.dimensions ?? { lengthMm: 4700, widthMm: 1980, heightMm: 1250, wheelbaseMm: 2780 },
    featuresEn: row.features_en ?? [],
    featuresAr: row.features_ar ?? [],
    colors: row.colors ?? [],
    imageUrl: row.image_url,
    galleryUrls: row.gallery_urls ?? [row.image_url],
    model3dUrl: row.model_3d_url ?? null,
    model3dStyle: row.model_3d_style ?? row.body_type ?? 'hypercar',
    featured: Boolean(row.featured),
    viewsCount: Number(row.views_count ?? 0),
    favoritesCount: Number(row.favorites_count ?? 0),
    isPublished: row.is_published !== false,
    createdAt: row.created_at,
  };
}

export function mapCarToDb(car: Partial<Car>) {
  const payload: Record<string, unknown> = {};
  if (car.id !== undefined) payload.id = car.id;
  if (car.brand !== undefined) payload.brand = car.brand;
  if (car.model !== undefined) payload.model = car.model;
  if (car.nameEn !== undefined) payload.name_en = car.nameEn;
  if (car.nameAr !== undefined) payload.name_ar = car.nameAr;
  if (car.taglineEn !== undefined) payload.tagline_en = car.taglineEn;
  if (car.taglineAr !== undefined) payload.tagline_ar = car.taglineAr;
  if (car.descriptionEn !== undefined) payload.description_en = car.descriptionEn;
  if (car.descriptionAr !== undefined) payload.description_ar = car.descriptionAr;
  if (car.year !== undefined) payload.year = car.year;
  if (car.price !== undefined) payload.price = car.price;
  if (car.currency !== undefined) payload.currency = car.currency;
  if (car.bodyType !== undefined) payload.body_type = car.bodyType;
  if (car.cylinders !== undefined) payload.cylinders = car.cylinders;
  if (car.horsepower !== undefined) payload.horsepower = car.horsepower;
  if (car.torqueNm !== undefined) payload.torque_nm = car.torqueNm;
  if (car.acceleration0_100 !== undefined) payload.acceleration_0_100 = car.acceleration0_100;
  if (car.topSpeedKmh !== undefined) payload.top_speed_kmh = car.topSpeedKmh;
  if (car.weightKg !== undefined) payload.weight_kg = car.weightKg;
  if (car.fuelConsumption !== undefined) payload.fuel_consumption = car.fuelConsumption;
  if (car.batteryRangeKm !== undefined) payload.battery_range_km = car.batteryRangeKm;
  if (car.drivetrain !== undefined) payload.drivetrain = car.drivetrain;
  if (car.fuelType !== undefined) payload.fuel_type = car.fuelType;
  if (car.transmission !== undefined) payload.transmission = car.transmission;
  if (car.dimensions !== undefined) payload.dimensions = car.dimensions;
  if (car.featuresEn !== undefined) payload.features_en = car.featuresEn;
  if (car.featuresAr !== undefined) payload.features_ar = car.featuresAr;
  if (car.colors !== undefined) payload.colors = car.colors;
  if (car.imageUrl !== undefined) payload.image_url = car.imageUrl;
  if (car.galleryUrls !== undefined) payload.gallery_urls = car.galleryUrls;
  if (car.model3dUrl !== undefined) payload.model_3d_url = car.model3dUrl;
  if (car.model3dStyle !== undefined) payload.model_3d_style = car.model3dStyle;
  if (car.featured !== undefined) payload.featured = car.featured;
  if (car.isPublished !== undefined) payload.is_published = car.isPublished;
  return payload;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapDbConfig(row: any): SavedConfig {
  return {
    id: row.id,
    userId: row.user_id,
    carId: row.car_id,
    title: row.title,
    paintColor: row.paint_color,
    paintFinish: row.paint_finish,
    wheelType: row.wheel_type,
    caliperColor: row.caliper_color,
    seatColor: row.seat_color,
    interiorTrim: row.interior_trim,
    environment: row.environment,
    selectedOptions: row.selected_options ?? [],
    totalPrice: Number(row.total_price),
    shareSlug: row.share_slug ?? row.id,
    createdAt: row.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapDbComparison(row: any): SavedComparison {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    carIds: row.car_ids ?? [],
    createdAt: row.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapDbDream(row: any): DreamCarItem {
  return {
    id: row.id,
    userId: row.user_id,
    carId: row.car_id,
    note: row.note ?? '',
    priority: Number(row.priority ?? 1),
    createdAt: row.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapDbMessage(row: any): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? null,
    subject: row.subject,
    message: row.message,
    carId: row.car_id ?? null,
    status: row.status,
    createdAt: row.created_at,
  };
}
