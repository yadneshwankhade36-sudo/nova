import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  line1: z.string().trim().min(1, "House / building is required"),
  street: z.string().trim().min(1, "Street is required"),
  city: z.string().trim().min(1, "City is required"),
  state: z.string().trim().min(1, "State is required"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
});

export const checkoutSchema = addressSchema.extend({
  paymentMethod: z.enum(["COD", "RAZORPAY"]),
  couponCode: z.string().trim().optional(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers, dashes"),
  description: z.string().trim().min(10),
  price: z.coerce.number().positive("Price must be positive (₹)"),
  originalPrice: z.coerce.number().positive("Original price must be positive (₹)"),
  stock: z.coerce.number().int().min(0),
  categoryId: z.string().min(1, "Category is required"),
  imageUrls: z.string().optional(), // comma-separated
  isFeatured: z.coerce.boolean().optional(),
  isBestSeller: z.coerce.boolean().optional(),
  isNewArrival: z.coerce.boolean().optional(),
  isTrending: z.coerce.boolean().optional(),
});

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(30),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.coerce.number().int().positive(),
  minSubtotal: z.coerce.number().int().min(0).default(0),
  usageLimit: z.coerce.number().int().positive().optional(),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(80).optional(),
  comment: z.string().trim().max(600).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});
