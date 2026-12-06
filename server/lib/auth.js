import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

export function jwtSecret() {
  return process.env.JWT_SECRET || "dev_fallback_jwt_secret_change_me";
}

export function signToken(id) {
  return jwt.sign({ id: String(id) }, jwtSecret(), { expiresIn: "7d" });
}

export function readToken(request) {
  let token = request.headers.get("token");
  const authorization = request.headers.get("authorization");
  if (!token && authorization?.startsWith("Bearer ")) token = authorization.slice(7);
  if (!token) return null;
  try {
    return jwt.verify(token, jwtSecret()).id;
  } catch {
    return null;
  }
}

export async function requireUser(request) {
  const userId = readToken(request);
  if (!userId) {
    return { error: Response.json({ success: false, error: "forbidden", message: "Not Authorized, login again" }, { status: 401 }) };
  }
  return { userId };
}

export async function requireAdmin(request) {
  const userId = readToken(request);
  if (!userId) {
    return { error: Response.json({ success: false, error: "forbidden", message: "Not Authorized, login again" }, { status: 401 }) };
  }
  const user = await userModel.findById(userId);
  if (!user) {
    return { error: Response.json({ success: false, error: "forbidden", message: "User not found" }, { status: 401 }) };
  }
  if (user.role !== "admin") {
    return { error: Response.json({ success: false, error: "forbidden", message: "Access denied. Admin role required" }, { status: 403 }) };
  }
  return { userId, user };
}
