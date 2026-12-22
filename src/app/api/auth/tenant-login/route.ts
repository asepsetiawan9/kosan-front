import { NextRequest, NextResponse } from 'next/server';
import { getBackendApiUrl, getForwardedHeaders } from '@/lib/server-api';

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 jam (selaras SANCTUM_EXPIRATION=480)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const apiUrl = getBackendApiUrl();

    const res = await fetch(`${apiUrl}/api/tenant/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...getForwardedHeaders(request),
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || 'Login penghuni gagal. Periksa kembali email/nomor HP dan kata sandi.' },
        { status: res.status }
      );
    }

    const response = NextResponse.json({
      message: data.message || 'Login berhasil',
      user: data.user,
      must_change_password: data.must_change_password,
    });

    const isSecure =
      request.nextUrl.protocol === 'https:' ||
      request.headers.get('x-forwarded-proto') === 'https';

    response.cookies.set('auth_token', data.token, {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    response.cookies.set('user_role', 'penyewa', {
      httpOnly: false,
      secure: isSecure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    response.cookies.set('must_change_password', data.must_change_password ? '1' : '0', {
      httpOnly: false,
      secure: isSecure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan sistem internal.';
    return NextResponse.json(
      { message: errorMessage },
      { status: 500 }
    );
  }
}
