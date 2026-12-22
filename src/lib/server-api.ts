import type { NextRequest } from 'next/server';

export function getBackendApiUrl(): string {
  const raw =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://127.0.0.1:8003';
  return raw.replace(/\/+$/, '');
}

export function getForwardedHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {};

  const forwardedFor = request.headers.get('x-forwarded-for')?.trim() || '';
  const realIp =
    request.headers.get('x-real-ip')?.trim() ||
    forwardedFor.split(',')[0]?.trim() ||
    '';

  if (forwardedFor) {
    headers['X-Forwarded-For'] = forwardedFor;
  } else if (realIp) {
    headers['X-Forwarded-For'] = realIp;
  }

  if (realIp) {
    headers['X-Real-IP'] = realIp;
  }

  const rawProto =
    request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase() ||
    request.nextUrl.protocol.replace(/:$/, '').toLowerCase() ||
    'http';
  const proto = rawProto === 'https' ? 'https' : 'http';

  const rawHost =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    request.headers.get('host')?.trim() ||
    request.nextUrl.host ||
    '';

  const isInternalPort = (p: string) => p === '3003' || p === '8003';
  const host =
    proto === 'https' ? rawHost.replace(/:(3003|8003)$/, '') : rawHost;

  if (host) {
    headers['X-Forwarded-Host'] = host;
  }

  headers['X-Forwarded-Proto'] = proto;

  const incomingPort =
    request.headers.get('x-forwarded-port')?.split(',')[0]?.trim() || '';
  const hostPortMatch = host.match(/:(\d+)$/);

  let port = '';
  if (incomingPort && !(proto === 'https' && isInternalPort(incomingPort))) {
    port = incomingPort;
  } else if (hostPortMatch) {
    port = hostPortMatch[1];
  } else if (proto === 'https') {
    port = '443';
  } else if (request.nextUrl.port && !isInternalPort(request.nextUrl.port)) {
    port = request.nextUrl.port;
  } else {
    port = '80';
  }

  if (proto === 'https' && (isInternalPort(port) || port === '80')) {
    port = '443';
  }

  headers['X-Forwarded-Port'] = port;

  return headers;
}
