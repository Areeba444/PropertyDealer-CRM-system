import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-default-secret');

// A simple in-memory store for rate limiting
const requestStore = new Map();

function getRateLimitKey(req) {
  // Prioritize user ID for authenticated users, fall back to IP
  const user = req.user;
  if (user && user.id) {
    return user.id;
  }
  return req.ip || req.headers.get('x-forwarded-for') || 'unknown-ip';
}

function checkRateLimit(key, role) {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = role === 'admin' ? 1000 : role === 'agent' ? 200 : 100;

  const record = requestStore.get(key);

  if (!record) {
    requestStore.set(key, [{ timestamp: now }]);
    return true;
  }

  // Filter out timestamps outside the current window
  const currentRequests = record.filter(ts => now - ts.timestamp < windowMs);

  if (currentRequests.length >= maxRequests) {
    return false;
  }

  currentRequests.push({ timestamp: now });
  requestStore.set(key, currentRequests);
  return true;
}

async function authenticate(req) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch (e) {
    return null;
  }
}

export async function middleware(req) {
  const path = req.nextUrl.pathname;
  
  // Attach user to the request object for downstream use
  const user = await authenticate(req);
  req.user = user;

  // API Route Protection & Rate Limiting
  if (path.startsWith('/api/')) {
    // Allow auth routes to proceed for login/register
    if (path.startsWith('/api/auth/')) {
      return NextResponse.next();
    }

    // For all other API routes, user must be authenticated
    if (!user) {
      return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
    }

    // Apply rate limiting
    const rateLimitKey = getRateLimitKey(req);
    if (!checkRateLimit(rateLimitKey, user.role)) {
      return NextResponse.json({ message: 'Too many requests' }, { status: 429 });
    }
  }

  // Page-based protection for dashboard
  if (path.startsWith('/dashboard/')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    if (path.startsWith('/dashboard/admin') && user.role !== 'admin') {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    if (path.startsWith('/dashboard/agent') && user.role !== 'agent') {
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
};