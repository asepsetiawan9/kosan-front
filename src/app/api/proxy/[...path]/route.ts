import { NextRequest, NextResponse } from 'next/server';
import { getBackendApiUrl, getForwardedHeaders } from '@/lib/server-api';

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return handleProxy(request, path, 'GET');
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return handleProxy(request, path, 'POST');
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return handleProxy(request, path, 'PUT');
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return handleProxy(request, path, 'PATCH');
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return handleProxy(request, path, 'DELETE');
}

async function handleProxy(request: NextRequest, pathArray: string[], method: string) {
  const path = pathArray.join('/');
  const search = request.nextUrl.search;
  const targetUrl = `${getBackendApiUrl()}/api/${path}${search}`;

  const token = request.cookies.get('auth_token')?.value;

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    ...getForwardedHeaders(request),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const contentType = request.headers.get('content-type');
  if (contentType && !contentType.includes('multipart/form-data')) {
    headers['Content-Type'] = contentType;
  }

  let body: BodyInit | undefined = undefined;
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    if (contentType?.includes('multipart/form-data')) {
      body = await request.formData();
    } else {
      const text = await request.text();
      if (text) {
        body = text;
      }
    }
  }

  try {
    const res = await fetch(targetUrl, {
      method,
      headers,
      body,
    });

    const resContentType = res.headers.get('content-type') || '';
    if (!resContentType.includes('application/json') && res.ok) {
      const buffer = await res.arrayBuffer();
      const outHeaders = new Headers();
      if (resContentType) outHeaders.set('Content-Type', resContentType);
      const disposition = res.headers.get('content-disposition');
      if (disposition) outHeaders.set('Content-Disposition', disposition);
      return new NextResponse(buffer, { status: res.status, headers: outHeaders });
    }

    const data = await res.json().catch(() => ({}));
    const response = NextResponse.json(data, { status: res.status });

    // Jika token kedaluwarsa atau tidak valid di backend (401), bersihkan cookie stale
    if (res.status === 401) {
      response.cookies.delete('auth_token');
      response.cookies.delete('user_role');
      response.cookies.delete('must_change_password');
    }

    return response;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Gagal menghubungi server API.';
    return NextResponse.json({ message: msg }, { status: 502 });
  }
}
