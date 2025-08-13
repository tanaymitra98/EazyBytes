import { api, APIError, Cookie } from "encore.dev/api";
import { adminPassword } from "./authz";

export interface AdminLoginRequest {
  password: string;
}

export interface AdminLoginResponse {
  ok: boolean;
  adminPasswordCookie: Cookie<"admin_password">;
}

// Verifies the admin password and returns a cookie to authenticate subsequent requests.
export const adminLogin = api<AdminLoginRequest, AdminLoginResponse>(
  { expose: true, method: "POST", path: "/admin/login" },
  async (req) => {
    const correctPassword = adminPassword();
    const providedPassword = (req.password || "").trim();

    if (!providedPassword) {
      throw APIError.invalidArgument("password is required");
    }
    
    if (!correctPassword) {
      throw APIError.internal("admin password not configured");
    }
    
    if (providedPassword !== correctPassword) {
      throw APIError.unauthenticated("invalid password");
    }

    // Set a cookie that the auth handler accepts for subsequent authenticated requests.
    const cookie: Cookie<"admin_password"> = {
      value: correctPassword,
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      // 7 day expiration
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      path: "/",
    };

    return {
      ok: true,
      adminPasswordCookie: cookie,
    };
  }
);
