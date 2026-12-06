import { updateStatus } from "@/server/http/handlers.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

export const POST = updateStatus;
export const PATCH = updateStatus;
