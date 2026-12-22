import { NextRequest, NextResponse } from 'next/server';
import { getBackendApiUrl, getForwardedHeaders } from '@/lib/server-api';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;

  if (!token) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const apiUrl = getBackendApiUrl();

  try {
    const res = await fetch(`${apiUrl}/api/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        ...getForwardedHeaders(request),
      },
    });

    if (!res.ok) {
      const response = NextResponse.json({ user: null }, { status: 401 });
      response.cookies.delete('auth_token');
      response.cookies.delete('user_role');
      response.cookies.delete('must_change_password');
      return response;
    }

    const data = await res.json();
    return NextResponse.json({ user: data.user });
  } catch {
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
