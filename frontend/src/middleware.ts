import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Fetch the current user session from Supabase
  const { data: { user } } = await supabase.auth.getUser()

  const isAuthPage = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/signup')
  const isProtectedPage = 
    request.nextUrl.pathname.startsWith('/dashboard') ||
    request.nextUrl.pathname.startsWith('/student') ||
    request.nextUrl.pathname.startsWith('/lecturer') ||
    request.nextUrl.pathname.startsWith('/admin') ||
    request.nextUrl.pathname.startsWith('/overview') ||
    request.nextUrl.pathname.startsWith('/users') ||
    request.nextUrl.pathname.startsWith('/departments') ||
    request.nextUrl.pathname.startsWith('/audit-log')

  if (request.nextUrl.pathname.startsWith('/api')) {
    return supabaseResponse
  }

  if (!user && isProtectedPage) {
    const url = request.nextUrl.clone()
    const currentPath = request.nextUrl.pathname
    url.pathname = '/login'
    url.searchParams.set('callbackUrl', currentPath)
    if (currentPath.startsWith('/lecturer')) {
      url.searchParams.set('role', 'lecturer')
    } else if (
      currentPath.startsWith('/overview') || 
      currentPath.startsWith('/users') || 
      currentPath.startsWith('/departments') || 
      currentPath.startsWith('/audit-log') || 
      currentPath.startsWith('/admin')
    ) {
      url.searchParams.set('role', 'admin')
    } else {
      url.searchParams.set('role', 'student')
    }
    return NextResponse.redirect(url)
  }

  if (user && isAuthPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  if (user) {
    const role = (user.user_metadata?.role || '').toUpperCase();
    const pathname = request.nextUrl.pathname;
    const isStudent = role === 'STUDENT' || (!role && (user.email?.includes('student') || user.email?.includes('alex')));
    const isLecturer = role === 'LECTURER' || user.email?.includes('dr.selam') || user.email?.includes('prof.');

    const isAdminRoute = 
      pathname.startsWith('/overview') ||
      pathname.startsWith('/users') ||
      pathname.startsWith('/departments') ||
      pathname.startsWith('/audit-log') ||
      pathname.startsWith('/admin');

    if (isStudent && (pathname.startsWith('/lecturer') || isAdminRoute)) {
      const url = request.nextUrl.clone();
      url.pathname = '/student';
      return NextResponse.redirect(url);
    }

    if (isLecturer && isAdminRoute) {
      const url = request.nextUrl.clone();
      url.pathname = '/lecturer';
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
