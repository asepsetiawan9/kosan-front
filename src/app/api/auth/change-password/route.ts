import { NextRequest, NextResponse } from 'next/server';
import { getBackendApiUrl, getForwardedHeaders } from '@/lib/server-api';

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 jam (selaras SANCTUM_EXPIRATION=480)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const apiUrl = getBackendApiUrl();
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ message: 'Sesi login tidak valid atau telah kedaluwarsa.' }, { status: 401 });
    }

    const res = await fetch(`${apiUrl}/api/tenant/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...getForwardedHeaders(request),
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || 'Gagal mengubah kata sandi.', errors: data.errors },
        { status: res.status }
      );
    }

    const response = NextResponse.json({
      message: data.message || 'Kata sandi berhasil diperbarui.',
    });

    const isSecure =
      request.nextUrl.protocol === 'https:' ||
      request.headers.get('x-forwarded-proto') === 'https';

    response.cookies.set('must_change_password', '0', {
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
