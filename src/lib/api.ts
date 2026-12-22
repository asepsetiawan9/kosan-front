export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  const url = `/api/proxy/${cleanEndpoint}`;

  const defaultHeaders: Record<string, string> = {
    'Accept': 'application/json',
  };

  if (!(options.body instanceof FormData) && !options.headers?.hasOwnProperty('Content-Type')) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg) as Error & { status?: number; errors?: Record<string, string[]> };
    error.status = response.status;
    error.errors = data.errors;
    throw error;
  }

  return data as T;
}

export function formatRupiah(amount: number | string): string {
  const numeric = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(numeric || 0);
}

export function resolveStreamUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('/api/proxy/')) {
    return trimmed;
  }

  if (trimmed.startsWith('/api/')) {
    return `/api/proxy/${trimmed.slice('/api/'.length)}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.pathname.startsWith('/api/proxy/')) {
        return `${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      if (/^\/api\/(admin|tenant)(\/|$)/.test(parsed.pathname)) {
        return `/api/proxy/${parsed.pathname.slice('/api/'.length)}${parsed.search}${parsed.hash}`;
      }
    } catch {
      return trimmed;
    }
  }

  return trimmed;
}

export function resolveStorageUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const isLocal =
        parsed.hostname === 'localhost' ||
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname === '0.0.0.0' ||
        parsed.hostname === '[::1]';

      if (isLocal) {
        return parsed.pathname.startsWith('/storage/')
          ? `${parsed.pathname}${parsed.search}`
          : `/storage${parsed.pathname.startsWith('/') ? '' : '/'}${parsed.pathname}${parsed.search}`;
      }
      return trimmed;
    } catch {
      return trimmed;
    }
  }

  if (trimmed.startsWith('/storage/')) return trimmed;
  if (trimmed.startsWith('storage/')) return `/${trimmed}`;
  if (trimmed.startsWith('/')) return `/storage${trimmed}`;
  return `/storage/${trimmed}`;
}

export function formatWaNumber(phone?: string | null, fallback = ''): string {
  if (!phone) return fallback;
  const digits = phone.replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}
