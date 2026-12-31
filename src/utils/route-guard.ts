
import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

export type ProtectedRole = "user" | "admin";

const JWT_ISSUER = "admin-portal";
const JWT_AUDIENCE = "admin-users";

const getSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("Invalid JWT configuration.");
  }

  return new TextEncoder().encode(secret);
};

const redirectTo = (
  request: NextRequest,
  pathname: string
) => {
  return NextResponse.redirect(
    new URL(pathname, request.url)
  );
};

export async function protectRoute(
  request: NextRequest,
  allowedRoles: ProtectedRole[]
) {
  const token = request.cookies.get("token")?.value;

  if (!token) {
    return redirectTo(request, "/login");
  }

  try {
    const { payload } = await jwtVerify(
      token,
      getSecret(),
      {
        algorithms: ["HS256"],
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      }
    );

    const userId = payload.userId;
    const role = payload.role;

    // Validate the authenticated identity.
    if (
      typeof userId !== "string" ||
      !userId ||
      (role !== "admin" && role !== "user")
    ) {
      throw new Error("Invalid authentication payload.");
    }

    // Redirect authenticated users to their own portal.
    if (!allowedRoles.includes(role)) {
      return redirectTo(
        request,
        role === "admin" ? "/admin" : "/client"
      );
    }

    return NextResponse.next();

  } catch {
    const response = redirectTo(request, "/login");

    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });

    return response;
  }
}
