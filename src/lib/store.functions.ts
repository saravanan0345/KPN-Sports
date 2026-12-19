import { createServerFn } from "@tanstack/react-start";
import { orderInputSchema } from "./order";
import { createOrder, fetchStorefront } from "./store.server";

export const getStorefront = createServerFn({ method: "GET" }).handler(async () => fetchStorefront());

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => orderInputSchema.parse(d))
  .handler(async ({ data }) => createOrder(data));
