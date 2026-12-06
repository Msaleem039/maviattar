import bcrypt from "bcryptjs";
import Stripe from "stripe";
import { ensureDb } from "../config/db.js";
import { readToken, requireAdmin, requireUser, signToken } from "../lib/auth.js";
import foodModel from "../models/foodModel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import { destroyCloudinary, storeImage } from "../services/images.js";
import { sendEmail } from "../services/mail.js";
import {
  adminReviews,
  createReview,
  deleteCoupon,
  deleteExtra,
  deleteProduct,
  importLegacy,
  lineKey,
  listCoupons,
  listExtras,
  listProducts,
  listPublicReviews,
  moderateReview,
  orderForViewer,
  ordersForAdmin,
  ordersForUser,
  placeOrder as placeRestaurantOrder,
  productBySlug,
  publicInfo,
  publicUser,
  quoteCart,
  recommendations,
  registerCustomer,
  reportReview,
  resolveReport,
  saveCoupon,
  saveExtra,
  saveProduct,
  saveRestaurantSettings,
  readSettings,
  updateOrderAdmin,
  updateProfile,
  applyPaymentEvent,
} from "../services/store.js";

const PUBLIC_CACHE = "public, s-maxage=30, stale-while-revalidate=120";

function json(data, status = 200, cache = "no-store") {
  return Response.json(data, { status, headers: { "Cache-Control": cache } });
}

function fail(code, status = 400, extra = {}) {
  return json({ success: false, error: code, message: extra.message || code, ...extra }, status);
}

function publicQuote(quote) {
  const rest = { ...quote };
  delete rest._built;
  return rest;
}

async function withDb(work) {
  try {
    await ensureDb();
  } catch (error) {
    console.error(error);
    return fail(error.code === "db_unconfigured" ? "db_unconfigured" : "generic", 503);
  }
  try {
    return await work();
  } catch (error) {
    console.error(error);
    return fail("generic");
  }
}

function parseField(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  if ((value.startsWith("{") && value.endsWith("}")) || (value.startsWith("[") && value.endsWith("]"))) {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

export async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("multipart/form-data")) {
    const form = await request.formData();
    const body = {};
    let file = null;
    for (const [key, value] of form.entries()) {
      if (typeof value === "object" && value !== null && typeof value.arrayBuffer === "function") {
        if (value.size > 0) file = value;
      } else if (typeof value === "string") {
        body[key] = parseField(value);
      }
    }
    return { body, file };
  }
  if (!type || type.includes("application/json") || type.includes("text/plain")) {
    const body = await request.json().catch(() => ({}));
    return { body: body && typeof body === "object" ? body : {}, file: null };
  }
  return { body: {}, file: null };
}

async function paramsOf(context) {
  return (await context?.params) || {};
}

async function saveIncoming(request, context) {
  const gate = await requireAdmin(request);
  if (gate.error) return gate.error;
  const { body, file } = await readBody(request);
  const image = await storeImage(body.image, file);
  if (!image.ok) return fail(image.code);
  const params = await paramsOf(context);
  const result = await saveProduct({ ...body, image: image.url, id: params.id || body.id || body.code });
  if (!result.ok) return fail(result.code);
  const message = params.id || body.id ? "Food Updated" : "Food Added";
  return json({ success: true, message, product: result.product });
}

export function listFood() {
  return withDb(async () => {
    const [products, extras, info] = await Promise.all([listProducts(), listExtras(), publicInfo()]);
    return json({ success: true, data: products, products, extras, info }, 200, PUBLIC_CACHE);
  });
}

export function addFood(request, context) {
  return withDb(() => saveIncoming(request, context));
}

export function updateFood(request, context) {
  return withDb(() => saveIncoming(request, context));
}

export function removeFood(request, context) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const { body } = await readBody(request);
    const params = await paramsOf(context);
    const id = body.id || params.id;
    const food = await foodModel.findOne({ $or: [{ code: id }, { _id: id }] }).catch(() => foodModel.findOne({ code: id }));
    if (food?.image) {
      try {
        await destroyCloudinary(food.image);
      } catch (error) {
        console.log("Error deleting from Cloudinary:", error);
      }
    }
    const removed = await deleteProduct(id);
    if (!removed) return fail("not_found", 404);
    return json({ success: true, message: "Food Removed" });
  });
}

export function foodItem(_request, context) {
  return withDb(async () => {
    const params = await paramsOf(context);
    const product = await productBySlug(decodeURIComponent(params.slug || ""));
    if (!product) return fail("not_found", 404);
    const related = await recommendations([product.id], 3);
    return json({ success: true, product, related }, 200, PUBLIC_CACHE);
  });
}

export function recommend(request) {
  return withDb(async () => {
    const ids = String(new URL(request.url).searchParams.get("ids") || "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    const products = await recommendations(ids, 4);
    return json({ success: true, products }, 200, PUBLIC_CACHE);
  });
}

export function reviews(request) {
  return withDb(async () => {
    const query = new URL(request.url).searchParams;
    const result = await listPublicReviews(
      {
        productId: query.get("productId"),
        sort: query.get("sort"),
        page: query.get("page"),
        pageSize: query.get("pageSize"),
      },
      readToken(request),
    );
    return json({ success: true, ...result });
  });
}

export function addReview(request) {
  return withDb(async () => {
    const gate = await requireUser(request);
    if (gate.error) return fail("review_forbidden", 401);
    const { body } = await readBody(request);
    const result = await createReview(gate.userId, body);
    if (!result.ok) return fail(result.code, 403);
    return json({ success: true, id: result.id }, 201);
  });
}

export function report(request) {
  return withDb(async () => {
    const gate = await requireUser(request);
    if (gate.error) return fail("forbidden", 401);
    const { body } = await readBody(request);
    const params = body;
    const result = await reportReview(gate.userId, params.reviewId, params.reason);
    if (!result.ok) return fail(result.code, 404);
    return json({ success: true });
  });
}

export function moderate(request, context) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const { body } = await readBody(request);
    const params = await paramsOf(context);
    const result = await moderateReview(params.id, body.status);
    if (!result.ok) return fail(result.code, result.code === "not_found" ? 404 : 400);
    return json({ success: true });
  });
}

export function reviewAdmin(request) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    return json({ success: true, ...(await adminReviews()) });
  });
}

export function resolve(request, context) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const params = await paramsOf(context);
    await resolveReport(params.id);
    return json({ success: true });
  });
}

export function extras(request) {
  return withDb(async () => {
    if (request.method === "GET") return json({ success: true, extras: await listExtras() });
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const { body } = await readBody(request);
    const result = await saveExtra(body ?? {});
    if (!result.ok) return fail(result.code);
    return json({ success: true, extras: result.extras });
  });
}

export function removeExtra(request, context) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const params = await paramsOf(context);
    await deleteExtra(params.id);
    return json({ success: true });
  });
}

export function settings(request) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    if (request.method === "GET") {
      const info = await publicInfo();
      const stored = await readSettings();
      return json({ success: true, info, complements: stored.complements });
    }
    const { body } = await readBody(request);
    const result = await saveRestaurantSettings(body ?? {});
    if (!result.ok) return fail(result.code);
    return json({ success: true, info: result.info, complements: result.complements });
  });
}

export function availability() {
  return withDb(async () => json({ success: true, ...(await publicInfo()) }, 200, PUBLIC_CACHE));
}

export function importFood(request) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const { body } = await readBody(request);
    const result = await importLegacy(body ?? {});
    return json({ success: true, ...result });
  });
}

export function registerUser(request) {
  return withDb(async () => {
    const { body } = await readBody(request);
    const result = await registerCustomer({ name: body.name, email: body.email, password: body.password, role: "user" });
    if (!result.ok) return fail(result.code, result.code === "email_taken" ? 409 : 400);
    const token = signToken(result.user._id);
    return json({ success: true, token, role: publicUser(result.user).role, user: publicUser(result.user) }, 201);
  });
}

export function loginUser(request) {
  return withDb(async () => {
    const { body } = await readBody(request);
    const user = await userModel.findOne({ email: String(body.email || "").trim().toLowerCase() });
    if (!user) return fail("credentials", 401);
    const isMatch = await bcrypt.compare(String(body.password || ""), user.password);
    if (!isMatch) return fail("credentials", 401);
    const token = signToken(user._id);
    return json({ success: true, token, role: user.role === "admin" ? "admin" : "customer", user: publicUser(user) });
  });
}

export function me(request) {
  return withDb(async () => {
    if (request.method === "GET") {
      const userId = readToken(request);
      if (!userId) return json({ success: true, user: null });
      const user = await userModel.findById(userId);
      return json({ success: true, user: publicUser(user) });
    }
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const { body } = await readBody(request);
    const result = await updateProfile(gate.userId, body);
    if (!result.ok) return fail(result.code);
    return json({ success: true, user: result.user });
  });
}

export function logoutUser() {
  return json({ success: true });
}

async function mutateCart(request, message, change) {
  const gate = await requireUser(request);
  if (gate.error) return gate.error;
  const { body } = await readBody(request);
  const userData = await userModel.findById(gate.userId);
  if (!userData) return fail("forbidden", 401);
  const cartData = { ...(userData.cartData || {}) };
  change(cartData, body);
  await userModel.findByIdAndUpdate(gate.userId, { cartData });
  return json({ success: true, message, cartData });
}

export function addToCart(request) {
  return withDb(() =>
    mutateCart(request, "Added to cart", (cartData, body) => {
      const variantIds = Array.isArray(body.variantIds) ? body.variantIds : [];
      const extraIds = Array.isArray(body.extraIds) ? body.extraIds : [];
      const key = variantIds.length || extraIds.length ? lineKey(body.itemId, variantIds, extraIds) : body.itemId;
      const amount = Math.max(1, Number(body.quantity) || 1);
      if (!cartData[key] || typeof cartData[key] === "number") cartData[key] = (Number(cartData[key]) || 0) + amount;
      else cartData[key].quantity = (cartData[key].quantity || 0) + amount;
      if (variantIds.length || extraIds.length) {
        cartData[key] = {
          quantity: typeof cartData[key] === "number" ? cartData[key] : cartData[key].quantity,
          variantIds,
          extraIds,
          itemId: body.itemId,
        };
      }
    }),
  );
}

export function removeFromCart(request) {
  return withDb(() =>
    mutateCart(request, "Removed from cart", (cartData, body) => {
      const key = body.lineId || body.itemId;
      if (typeof cartData[key] === "number" && cartData[key] > 0) cartData[key] -= 1;
      else if (cartData[key]?.quantity > 0) cartData[key].quantity -= 1;
      if (cartData[key] === 0 || cartData[key]?.quantity === 0) delete cartData[key];
    }),
  );
}

export function getCart(request) {
  return withDb(async () => {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const userData = await userModel.findById(gate.userId);
    return json({ success: true, cartData: userData?.cartData || {} });
  });
}

async function notifyAdmin(order) {
  const email = process.env.ORDER_NOTIFY_EMAIL;
  if (!email) return;
  await sendEmail({
    email,
    subject: `New Order Received - Order #${order.id}`,
    templatePath: "order-notification.ejs",
    templateData: {
      orderId: order.id,
      status: order.status,
      orderDate: order.createdAt,
      userId: order.customer?.name || "Guest",
      items: order.items,
      amount: order.total,
      address: order.customer,
    },
  });
}

export function placeOrder(request) {
  return withDb(async () => {
    const { body } = await readBody(request);
    if (Array.isArray(body.lines)) {
      const result = await placeRestaurantOrder({
        lines: body.lines,
        service: body.service,
        couponCode: body.couponCode,
        scheduled: body.scheduled,
        userId: readToken(request),
        idempotencyKey: body.idempotencyKey,
        expectedTotalCents: Number(body.expectedTotalCents),
        paymentMethod: body.paymentMethod,
        customer: body.customer ?? {},
      });
      if (!result.ok) {
        const extra = result.quote ? { quote: publicQuote(result.quote) } : {};
        return fail(result.code, result.code === "forbidden" ? 403 : 400, extra);
      }
      notifyAdmin(result.order).catch(() => {});
      return json(
        { success: true, message: "Order placed", orderId: result.order.id, order: result.order, replayed: result.replayed },
        result.replayed ? 200 : 201,
      );
    }
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) return fail("empty");
    if (!body.amount || typeof body.amount !== "number") return fail("generic", 400, { message: "Amount is required and must be a number" });
    if (!body.address || typeof body.address !== "object") return fail("address");
    const userId = readToken(request);
    const created = await orderModel.create({
      userId: userId || body.userId || null,
      items: body.items,
      amount: body.amount,
      address: body.address,
      status: "pending",
      payment: false,
      paymentStatus: "unpaid",
      paymentMethod: "cod",
    });
    if (userId) await userModel.findByIdAndUpdate(userId, { cartData: {} }).catch(() => {});
    return json({ success: true, message: "Order placed successfully (Cash on Delivery)", orderId: created._id });
  });
}

export function quoteOrder(request) {
  return withDb(async () => {
    const { body } = await readBody(request);
    if (!Array.isArray(body?.lines)) return fail("generic");
    const quote = await quoteCart({
      lines: body.lines,
      service: body.service,
      couponCode: body.couponCode,
      scheduled: body.scheduled,
      userId: readToken(request),
      phone: body.phone || body.customer?.phone || "",
    });
    return json({ success: true, ...publicQuote(quote) });
  });
}

export function verifyOrder() {
  return fail("payment_locked", 400, { message: "Payment is confirmed by the payment provider, not by this page." });
}

export function userOrders(request) {
  return withDb(async () => {
    const gate = await requireUser(request);
    if (gate.error) return gate.error;
    const orders = await ordersForUser(gate.userId);
    return json({ success: true, data: orders, orders });
  });
}

export function listOrders(request) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const orders = await ordersForAdmin();
    const status = new URL(request.url).searchParams.get("status") ?? "pending";
    const data = status === "all" ? orders : orders.filter((order) => order.status === status);
    return json({ success: true, data, orders: data });
  });
}

export function updateStatus(request, context) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const { body } = await readBody(request);
    const params = await paramsOf(context);
    const result = await updateOrderAdmin(params.id || body.orderId, {
      status: body.status,
      fulfillment: body.fulfillment,
      payment: body.payment,
    });
    if (!result.ok) return fail(result.code, result.code === "not_found" ? 404 : 400);
    return json({ success: true, message: "Status Updated Successfully", order: result.order });
  });
}

export function listDeliveredOrders(request) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const orders = (await ordersForAdmin()).filter((order) => order.status !== "pending");
    return json({ success: true, data: orders, orders });
  });
}

export function trackOrder(request, context) {
  return withDb(async () => {
    const params = await paramsOf(context);
    const order = await orderForViewer(params.id, {
      userId: readToken(request),
      token: request.headers.get("x-order-token") || "",
      phone: new URL(request.url).searchParams.get("phone") || "",
      admin: false,
    });
    if (!order) return fail("not_found", 404);
    return json({ success: true, order });
  });
}

export function coupons(request) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    if (request.method === "GET") return json({ success: true, coupons: await listCoupons() });
    const { body } = await readBody(request);
    const result = await saveCoupon(body ?? {});
    if (!result.ok) return fail(result.code);
    return json({ success: true, coupons: result.coupons });
  });
}

export function removeCoupon(request, context) {
  return withDb(async () => {
    const gate = await requireAdmin(request);
    if (gate.error) return gate.error;
    const params = await paramsOf(context);
    await deleteCoupon(params.code);
    return json({ success: true });
  });
}

export function orderWebhook(request) {
  return withDb(async () => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) return fail("generic", 503);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_unconfigured");
    const raw = await request.text();
    let event;
    try {
      event = stripe.webhooks.constructEvent(raw, request.headers.get("stripe-signature"), secret);
    } catch (error) {
      console.log(error.message);
      return fail("generic");
    }
    const object = event.data?.object ?? {};
    const orderId = object.metadata?.orderId || object.client_reference_id;
    const amount = object.amount_total ?? object.amount_received ?? object.amount;
    if (event.type === "checkout.session.completed" || event.type === "payment_intent.succeeded") {
      const result = await applyPaymentEvent({ id: event.id, type: "paid", orderId, amountCents: amount });
      if (!result.ok) return fail(result.code);
      return json({ received: true, duplicate: Boolean(result.duplicate) });
    }
    if (event.type === "payment_intent.payment_failed") {
      await applyPaymentEvent({ id: event.id, type: "failed", orderId });
      return json({ received: true });
    }
    if (event.type === "payment_intent.canceled") {
      await applyPaymentEvent({ id: event.id, type: "cancelled", orderId });
      return json({ received: true });
    }
    return json({ received: true, ignored: true });
  });
}

export function health() {
  return json({ success: true, service: "maviattar" });
}
