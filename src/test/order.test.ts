import { describe, expect, it } from "vitest";
import { addToCart } from "@/lib/cart";
import {
  buildWhatsAppMessage,
  computeTotals,
  customerSchema,
  isValidEmail,
  isValidIndianMobile,
  isValidPinCode,
  shippingLabel,
  whatsappUrl,
} from "@/lib/order";
import {
  calcDiscountPercent,
  cleanHeroSubheading,
  formatProductDescription,
  parseProductMeta,
} from "@/lib/storefront";

const customer = customerSchema.parse({
  fullName: "Arun Kumar",
  mobile: "+91 98765 43210",
  email: "arun@example.com",
  deliveryAddress: "12A, Gandhi Road, Anna Nagar, Chennai, Tamil Nadu - 600040",
});
const lines = [
  { name: "Bat A", category: "Triple Blade", unitPrice: 1500, quantity: 2 },
  { name: "Bat B", category: "Player Edition", unitPrice: 2500, quantity: 1 },
];

describe("order rules", () => {
  it("accepts only 10-digit Indian mobile numbers starting 6-9 when provided", () => {
    expect(isValidIndianMobile("6381574175")).toBe(true);
    expect(isValidIndianMobile("+91 93616 76840")).toBe(true);
    expect(isValidIndianMobile("5381574175")).toBe(false);
    expect(isValidIndianMobile("63815741")).toBe(false);
    expect(customer.mobile).toBe("9876543210");
  });

  it("accepts only 6-digit PIN codes not starting with 0", () => {
    expect(isValidPinCode("600040")).toBe(true);
    expect(isValidPinCode("060004")).toBe(false);
    expect(isValidPinCode("60004")).toBe(false);
  });

  it("requires Name, Phone Number, and Delivery Address while allowing Email to be optional", () => {
    const validWithoutEmail = customerSchema.safeParse({
      fullName: "Arun",
      mobile: "9876543210",
      email: "",
      deliveryAddress: "12A Gandhi Road, Chennai 600040",
    });
    expect(validWithoutEmail.success).toBe(true);

    const missingName = customerSchema.safeParse({
      fullName: "",
      mobile: "9876543210",
      email: "",
      deliveryAddress: "12A Gandhi Road, Chennai 600040",
    });
    expect(missingName.success).toBe(false);

    const missingPhone = customerSchema.safeParse({
      fullName: "Arun",
      mobile: "",
      email: "",
      deliveryAddress: "12A Gandhi Road, Chennai 600040",
    });
    expect(missingPhone.success).toBe(false);

    const missingAddress = customerSchema.safeParse({
      fullName: "Arun",
      mobile: "9876543210",
      email: "arun@example.com",
      deliveryAddress: "   ",
    });
    expect(missingAddress.success).toBe(false);

    expect(isValidEmail("arun@example.com")).toBe(true);
    expect(isValidEmail("invalid-email")).toBe(false);
    expect(
      customerSchema.safeParse({
        fullName: "Arun",
        mobile: "9876543210",
        email: "bad-email",
        deliveryAddress: "12A Gandhi Road, Chennai",
      }).success,
    ).toBe(false);
  });

  it("adds price times quantity for the subtotal and formats delivery charge including 0", () => {
    expect(computeTotals(lines, 100)).toEqual({ subtotal: 5500, shipping: 100, total: 5600 });
    expect(computeTotals(lines, 0)).toEqual({ subtotal: 5500, shipping: 0, total: 5500 });
    expect(computeTotals(lines, null)).toEqual({ subtotal: 5500, shipping: null, total: 5500 });
    expect(shippingLabel(0)).toBe("₹0");
    expect(shippingLabel(100)).toBe("₹100");
    expect(shippingLabel(null)).toBe("To be confirmed on WhatsApp");
  });

  it("merges quantities when the same bat is added to the cart twice", () => {
    const cart = addToCart(addToCart([], "a", 1), "a", 2);
    expect(cart).toEqual([{ productId: "a", quantity: 3 }]);
    expect(addToCart(cart, "b")).toHaveLength(2);
  });

  it("puts every cart item and all required details in the WhatsApp message", () => {
    const message = buildWhatsAppMessage({
      customer,
      lines,
      totals: computeTotals(lines, 100),
      date: new Date("2026-12-18T05:00:00Z"),
    });
    for (const part of [
      "NEW ORDER – KPN SPORTS",
      "Customer Name: Arun Kumar",
      "Phone Number: 9876543210",
      "Email: arun@example.com",
      "Delivery Address:",
      "12A, Gandhi Road, Anna Nagar, Chennai, Tamil Nadu - 600040",
      "Bat A",
      "Category: Triple Blade",
      "Price: ₹1,500",
      "Quantity: 2",
      "Bat B",
      "Subtotal: ₹5,500",
      "Delivery Charge: ₹100",
      "Total Amount: ₹5,600",
      "Order Date: 18 Dec 2026",
    ]) {
      expect(message).toContain(part);
    }
  });

  it("opens WhatsApp to the KPN SPORTS admin number", () => {
    expect(whatsappUrl("916381574175", "hi there")).toBe("https://wa.me/916381574175?text=hi%20there");
  });

  it("calculates discount percentage from MRP and Offer Price and round-trips product metadata", () => {
    expect(calcDiscountPercent(200, 100)).toBe(50);
    expect(calcDiscountPercent(1200, 499)).toBe(58);
    expect(calcDiscountPercent(200, 200)).toBeNull();
    expect(calcDiscountPercent(null, 100)).toBeNull();

    const encoded = formatProductDescription({
      description: "Grade 1 English Willow bat",
      mrpInr: 200,
      stockQty: 8,
      specs: "Short Handle · 1180g",
    });
    expect(parseProductMeta(encoded)).toEqual({
      description: "Grade 1 English Willow bat",
      mrpInr: 200,
      stockQty: 8,
      specs: "Short Handle · 1180g",
    });

    expect(
      cleanHeroSubheading(
        'Premium Cricket Bats.\n<!--kpn-store:{"qr":"uploads/qr.png","qrName":"KPN"}-->',
      ),
    ).toBe("Premium Cricket Bats.");
  });
});
