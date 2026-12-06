import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import {
  addFood,
  health,
  listFood,
  listOrders,
  loginUser,
  placeOrder,
  quoteOrder,
  registerUser,
  removeFood,
  trackOrder,
  updateFood,
  updateStatus,
} from "../server/http/handlers.js";

const TEST_DB = "maviattar_migration_test";

function jsonRequest(url: string, body: unknown, token?: string) {
  const headers = new Headers({ "content-type": "application/json" });
  if (token) headers.set("token", token);
  return new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
}

function upcomingPickup() {
  const probe = new Date(Date.now() + 26 * 60 * 60 * 1000);
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(probe);
  return { date, time: "14:00" };
}

async function mongooseClient() {
  const imported = await import("mongoose");
  return imported.default;
}

before(async () => {
  process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || `mongodb://127.0.0.1:27017/${TEST_DB}`;
  process.env.JWT_SECRET = "test-secret-value";
  process.env.ADMIN_EMAIL = "admin@example.com";
  process.env.ADMIN_PASSWORD = "Admin-pass-1";
  delete process.env.ORDER_NOTIFY_EMAIL;
  const mongoose = await mongooseClient();
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

after(async () => {
  const mongoose = await mongooseClient();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI || `mongodb://127.0.0.1:27017/${TEST_DB}`);
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("health responds without a database call shape", async () => {
  const response = await health();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
});

test("authentication, product changes, and the order workflow", async () => {
  const badLogin = await loginUser(jsonRequest("http://local/api/user/login", { email: "admin@example.com", password: "wrong-password" }));
  assert.equal(badLogin.status, 401);

  const adminLogin = await loginUser(jsonRequest("http://local/api/user/login", { email: "admin@example.com", password: "Admin-pass-1" }));
  assert.equal(adminLogin.status, 200);
  const admin = await adminLogin.json();
  assert.equal(admin.role, "admin");
  assert.ok(admin.token);

  const registered = await registerUser(
    jsonRequest("http://local/api/user/register", { name: "Amina Khan", email: "amina@example.com", password: "customer-pass", role: "admin" }),
  );
  assert.equal(registered.status, 201);
  const customer = await registered.json();
  assert.equal(customer.role, "customer");

  const duplicate = await registerUser(
    jsonRequest("http://local/api/user/register", { name: "Amina Khan", email: "amina@example.com", password: "customer-pass" }),
  );
  assert.equal(duplicate.status, 409);

  const denied = await addFood(jsonRequest("http://local/api/food/add", { name: "Nope", description: "Nope", category: "poulet", price: 5, image: "https://images.unsplash.com/photo" }, customer.token));
  assert.equal(denied.status, 403);

  const created = await addFood(
    jsonRequest(
      "http://local/api/food/add",
      {
        name: "Test Curry",
        description: "A migration test curry with rice.",
        category: "tops",
        price: 11.5,
        image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398",
      },
      admin.token,
    ),
  );
  assert.equal(created.status, 200);
  const createdBody = await created.json();
  assert.equal(createdBody.success, true);
  const productId = createdBody.product.id;

  const catalog = await listFood();
  const catalogBody = await catalog.json();
  assert.ok(catalogBody.products.some((product: { id: string }) => product.id === productId));
  assert.ok(catalogBody.products.some((product: { id: string }) => product.id === "mc-1"));

  const updated = await updateFood(
    jsonRequest(
      "http://local/api/food/update",
      {
        id: productId,
        name: "Test Curry",
        description: "A migration test curry with rice.",
        category: "tops",
        price: 12.5,
        image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398",
      },
      admin.token,
    ),
  );
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).product.price, 12.5);

  const quoteResponse = await quoteOrder(
    jsonRequest("http://local/api/order/quote", {
      lines: [{ productId: "mc-1", quantity: 1, variantIds: [], extraIds: [] }],
      service: "pickup",
      scheduled: upcomingPickup(),
      phone: "0612345678",
    }),
  );
  assert.equal(quoteResponse.status, 200);
  const quote = await quoteResponse.json();
  assert.equal(quote.canSubmit, true);

  const placed = await placeOrder(
    jsonRequest("http://local/api/order/place", {
      lines: [{ productId: "mc-1", quantity: 1, variantIds: [], extraIds: [] }],
      service: "pickup",
      scheduled: upcomingPickup(),
      idempotencyKey: "idempotency-key-0001",
      expectedTotalCents: quote.totalCents,
      paymentMethod: "cod",
      customer: { name: "Amina Khan", phone: "0612345678", email: "amina@example.com", address: "", note: "" },
    }),
  );
  assert.equal(placed.status, 201);
  const orderBody = await placed.json();
  assert.equal(orderBody.success, true);
  assert.ok(orderBody.order.accessToken);

  const tracked = await trackOrder(new Request(`http://local/api/order/track/${orderBody.order.id}`, { headers: { "x-order-token": orderBody.order.accessToken } }), {
    params: Promise.resolve({ id: orderBody.order.id }),
  });
  assert.equal(tracked.status, 200);

  const hidden = await listOrders(new Request("http://local/api/order/list?status=all", { headers: { token: customer.token } }));
  assert.equal(hidden.status, 403);
  const visible = await listOrders(new Request("http://local/api/order/list?status=all", { headers: { token: admin.token } }));
  assert.equal(visible.status, 200);
  assert.ok((await visible.json()).orders.some((order: { id: string }) => order.id === orderBody.order.id));

  const status = await updateStatus(
    jsonRequest(`http://local/api/order/status/${orderBody.order.id}`, { status: "confirmed" }, admin.token),
    { params: Promise.resolve({ id: orderBody.order.id }) },
  );
  assert.equal(status.status, 200);
  assert.equal((await status.json()).order.status, "confirmed");

  const removed = await removeFood(jsonRequest("http://local/api/food/remove", { id: productId }, admin.token));
  assert.equal(removed.status, 200);
});
