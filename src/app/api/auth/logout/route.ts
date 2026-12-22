import { NextRequest, NextResponse } from 'next/server';
import { getBackendApiUrl, getForwardedHeaders } from '@/lib/server-api';

export async function POST(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const apiUrl = getBackendApiUrl();

  if (token) {
    try {
      await fetch(`${apiUrl}/api/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          ...getForwardedHeaders(request),
        },
      });
    } catch {
      // Abaikan jika network error saat logout di backend
    }
  }

  const response = NextResponse.json({ message: 'Logout berhasil' });
  response.cookies.delete('auth_token');
  response.cookies.delete('user_role');
  response.cookies.delete('must_change_password');
  return response;
}
