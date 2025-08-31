import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAdmin = token?.role === "ADMIN";
    const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
    const isAuthRoute = req.nextUrl.pathname.startsWith("/auth");

    // If user is admin and trying to access non-admin routes, redirect to admin
    if (
      isAdmin &&
      !isAdminRoute &&
      !isAuthRoute &&
      req.nextUrl.pathname !== "/"
    ) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    // If user is not admin and trying to access admin routes, redirect to home
    if (!isAdmin && isAdminRoute) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
        const isAuthRoute = req.nextUrl.pathname.startsWith("/auth");

        // Allow access to auth routes
        if (isAuthRoute) return true;

        // Require authentication for admin routes
        if (isAdminRoute) return !!token;

        // Allow access to public routes
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/auth/:path*"],
};
