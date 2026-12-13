import { clerkMiddleware } from '@clerk/nextjs/server';

const publicRoutes = new Set([
  '/',
  '/about',
  '/api/urls/create',
  '/faq',
  '/privacy',
  '/sign-in',
  '/sso-callback',
  '/terms',
]);

export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  const isShortCodeRoute = /^\/[a-zA-Z0-9_-]+$/.test(pathname);
  const isRedirectApiRoute = pathname.startsWith('/api/urls/redirect/');
  const isSignInRoute = pathname === '/sign-in' || pathname.startsWith('/sign-in/');

  if (
    !publicRoutes.has(pathname) &&
    !isShortCodeRoute &&
    !isRedirectApiRoute &&
    !isSignInRoute
  ) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    "/((?!_next|.*\\..*).*)",
    // Optional: Match API routes
    "/(api|trpc)(.*)",
  ],
}; 