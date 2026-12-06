const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const routes = [
  ["app/api/health/route.ts", { GET: "health" }],
  ["app/api/food/list/route.ts", { GET: "listFood" }],
  ["app/api/food/add/route.ts", { POST: "addFood" }],
  ["app/api/food/update/route.ts", { POST: "updateFood" }],
  ["app/api/food/update/[id]/route.ts", { POST: "updateFood" }],
  ["app/api/food/remove/route.ts", { POST: "removeFood" }],
  ["app/api/food/remove/[id]/route.ts", { DELETE: "removeFood" }],
  ["app/api/food/item/[slug]/route.ts", { GET: "foodItem" }],
  ["app/api/food/recommendations/route.ts", { GET: "recommend" }],
  ["app/api/food/reviews/route.ts", { GET: "reviews", POST: "addReview" }],
  ["app/api/food/reviews/admin/route.ts", { GET: "reviewAdmin" }],
  ["app/api/food/reviews/report/route.ts", { POST: "report" }],
  ["app/api/food/reviews/reports/[id]/route.ts", { PATCH: "resolve" }],
  ["app/api/food/reviews/[id]/route.ts", { PATCH: "moderate" }],
  ["app/api/food/extras/route.ts", { GET: "extras", POST: "extras" }],
  ["app/api/food/extras/[id]/route.ts", { DELETE: "removeExtra" }],
  ["app/api/food/settings/route.ts", { GET: "settings", PUT: "settings", POST: "settings" }],
  ["app/api/food/availability/route.ts", { GET: "availability" }],
  ["app/api/food/import/route.ts", { POST: "importFood" }],
  ["app/api/user/register/route.ts", { POST: "registerUser" }],
  ["app/api/user/login/route.ts", { POST: "loginUser" }],
  ["app/api/user/me/route.ts", { GET: "me", PATCH: "me" }],
  ["app/api/user/logout/route.ts", { POST: "logoutUser" }],
  ["app/api/cart/add/route.ts", { POST: "addToCart" }],
  ["app/api/cart/remove/route.ts", { POST: "removeFromCart" }],
  ["app/api/cart/get/route.ts", { POST: "getCart" }],
  ["app/api/order/place/route.ts", { POST: "placeOrder" }],
  ["app/api/order/quote/route.ts", { POST: "quoteOrder" }],
  ["app/api/order/verify/route.ts", { POST: "verifyOrder" }],
  ["app/api/order/userorders/route.ts", { GET: "userOrders", POST: "userOrders" }],
  ["app/api/order/list/route.ts", { GET: "listOrders" }],
  ["app/api/order/status/route.ts", { POST: "updateStatus" }],
  ["app/api/order/status/[id]/route.ts", { POST: "updateStatus", PATCH: "updateStatus" }],
  ["app/api/order/delivered/route.ts", { GET: "listDeliveredOrders" }],
  ["app/api/order/track/[id]/route.ts", { GET: "trackOrder" }],
  ["app/api/order/coupons/route.ts", { GET: "coupons", POST: "coupons" }],
  ["app/api/order/coupons/[code]/route.ts", { DELETE: "removeCoupon" }],
  ["app/api/order/webhook/route.ts", { POST: "orderWebhook" }],
];

for (const [file, methods] of routes) {
  const names = [...new Set(Object.values(methods))].join(", ");
  const exports = Object.entries(methods)
    .map(([method, name]) => `export const ${method} = ${name};`)
    .join("\n");
  const source = `import { ${names} } from "@/server/http/handlers.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

${exports}
`;
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, source);
}

console.log(`wrote ${routes.length} routes`);
