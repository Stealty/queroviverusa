import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - Next internals (_next/static, _next/image)
     * - favicon and static images
     * - the public form (`/formulario`) which is anonymous and doesn't
     *   benefit from an auth roundtrip on every request
     */
    '/((?!_next/static|_next/image|favicon\\.ico|formulario|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
