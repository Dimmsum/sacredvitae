import { clerkMiddleware } from "@clerk/nextjs/server";

// Only the studio uses Clerk. Access is enforced by requireAdmin() next to the data, not here.
export default clerkMiddleware();

export const config = { matcher: ["/admin/:path*", "/__clerk/(.*)"] };
