import { coupons } from "@/server/http/handlers.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

export const GET = coupons;
export const POST = coupons;
