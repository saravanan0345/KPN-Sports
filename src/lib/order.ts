import { z } from "zod";

export const MAX_QTY = 20;

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** Strips spaces, dashes and a leading +91 / 91 / 0, leaving the 10-digit number if there is one. */
export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function isValidIndianMobile(input: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeMobile(input));
}

export function isValidPinCode(input: string): boolean {
  return /^[1-9]\d{5}$/.test(input.trim());
}

export function isValidEmail(input: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim());
}

export const customerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name is required")
    .max(120, "Name is too long"),
  mobile: z
    .string()
    .trim()
    .refine(isValidIndianMobile, "Enter a valid 10-digit Indian mobile number")
    .transform(normalizeMobile),
  email: z
    .string()
    .trim()
    .max(160, "Email is too long")
    .refine((v) => v === "" || isValidEmail(v), "Enter a valid email address")
    .optional()
    .default(""),
  deliveryAddress: z
    .string()
    .trim()
    .min(5, "Delivery address is required")
    .max(500, "Delivery address is too long"),
});

export type CustomerDetails = z.infer<typeof customerSchema>;

export const orderInputSchema = z.object({
  customer: customerSchema,
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().min(1).max(MAX_QTY),
      }),
    )
    .min(1, "Your order is empty")
    .max(30),
});

export type OrderLine = {
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
};

export type OrderTotals = { subtotal: number; shipping: number | null; total: number };

/** Shipping of null means the charge has not been set yet and is agreed on WhatsApp. */
export function computeTotals(lines: OrderLine[], shippingCharge: number | null): OrderTotals {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const shipping = lines.length === 0 ? 0 : shippingCharge;
  return { subtotal, shipping, total: subtotal + (shipping ?? 0) };
}

export function shippingLabel(shipping: number | null): string {
  if (shipping === null) return "To be confirmed on WhatsApp";
  return formatINR(shipping);
}

export function formatAddress(c: CustomerDetails): string {
  return c.deliveryAddress.trim();
}

export function formatOrderDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function buildWhatsAppMessage(args: {
  orderNumber?: string;
  customer: CustomerDetails;
  lines: OrderLine[];
  totals: OrderTotals;
  date: Date;
}): string {
  const { customer, lines, totals } = args;
  const products = lines
    .map(
      (l, i) =>
        `${i + 1}. ${l.name}\n   Category: ${l.category}\n   Price: ${formatINR(l.unitPrice)}\n   Quantity: ${l.quantity}`,
    )
    .join("\n");
  return [
    "*NEW ORDER – KPN SPORTS*",
    ...(args.orderNumber ? [`Order No: ${args.orderNumber}`] : []),
    "",
    ...(customer.fullName ? [`Customer Name: ${customer.fullName}`] : []),
    ...(customer.mobile ? [`Phone Number: ${customer.mobile}`] : []),
    ...(customer.email ? [`Email: ${customer.email}`] : []),
    "Delivery Address:",
    formatAddress(customer),
    "",
    "Ordered Products:",
    products,
    "",
    `Subtotal: ${formatINR(totals.subtotal)}`,
    `Delivery Charge: ${shippingLabel(totals.shipping)}`,
    `Total Amount: ${formatINR(totals.total)}${totals.shipping === null ? " + delivery" : ""}`,
    "",
    `Order Date: ${formatOrderDate(args.date)}`,
  ].join("\n");
}

export function whatsappUrl(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;
