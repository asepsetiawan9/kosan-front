export interface DoorSearchTerms {
  like: string[];
  exact: string[];
}

const dedupeCaseInsensitive = (values: string[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of values) {
    const trimmed = val.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
};

export const extractDoorSearchTerms = (search: string): DoorSearchTerms => {
  const raw = search.replace(/\s+/g, ' ').trim();
  if (!raw) return { like: [], exact: [] };

  const like: string[] = [raw];
  const exact: string[] = [];

  const prefixRegex = /^(?:(?:nomor|no\.?)\s*(?:pintu|kamar|unit)|pintu|kamar|kmr|unit|nomor|no\.?)\s*[:#-]?\s*/i;
  const stripped = raw.replace(prefixRegex, '').trim();
  const hasDoorPrefix = stripped !== raw && stripped.length > 0;
  const core = hasDoorPrefix ? stripped : raw;

  if (hasDoorPrefix) {
    like.push(core);
  }

  const match = /^([a-zA-Z]{0,4})[-_\s]?0*(\d{1,4})([a-zA-Z]?)$/.exec(core);
  if (core.length <= 12 && match) {
    const prefix = match[1];
    const rawDigitsOnly = core.replace(/^([a-zA-Z]{0,4})[-_\s]?/, '').replace(/[a-zA-Z]/g, '');
    const num = match[2].replace(/^0+/, '') || '0';
    const suffix = match[3];
    const padded2 = num.padStart(2, '0');
    const padded3 = num.padStart(3, '0');
    const hasLeadingZeros = rawDigitsOnly.length > num.length;

    if (prefix) {
      if (hasLeadingZeros) {
        like.push(`${prefix}${padded2}${suffix}`, `${prefix}${padded3}${suffix}`, `${prefix}-${padded2}${suffix}`, `${prefix} ${padded2}${suffix}`);
        exact.push(`${prefix}${num}${suffix}`, `${prefix}-${num}${suffix}`, `${prefix} ${num}${suffix}`);
      } else {
        like.push(
          `${prefix}${num}${suffix}`,
          `${prefix}${padded2}${suffix}`,
          `${prefix}${padded3}${suffix}`,
          `${prefix}-${num}${suffix}`,
          `${prefix}-${padded2}${suffix}`,
          `${prefix} ${num}${suffix}`,
          `${prefix} ${padded2}${suffix}`
        );
      }
    } else if (hasLeadingZeros) {
      like.push(`${padded2}${suffix}`, `P${padded2}${suffix}`, `P-${padded2}${suffix}`);
      exact.push(`${num}${suffix}`);
    } else {
      like.push(`${num}${suffix}`);
      if (num.length === 1) {
        like.push(`${padded2}${suffix}`);
      }
      if (hasDoorPrefix) {
        like.push(`P${padded2}${suffix}`, `P-${padded2}${suffix}`);
        exact.push(`P${num}${suffix}`);
      }
    }
  }

  return {
    like: dedupeCaseInsensitive(like),
    exact: dedupeCaseInsensitive(exact),
  };
};

export const matchesDoorSearch = (haystack: string, search: string): boolean => {
  const normalizedHaystack = haystack.trim().toLowerCase();
  if (!normalizedHaystack) return false;

  const { like, exact } = extractDoorSearchTerms(search);
  for (const term of like) {
    if (normalizedHaystack.includes(term.toLowerCase())) {
      return true;
    }
  }

  if (exact.length > 0) {
    const tokens = normalizedHaystack.split(/[\s,|/]+/);
    for (const term of exact) {
      const lower = term.toLowerCase();
      if (normalizedHaystack === lower || tokens.includes(lower)) {
        return true;
      }
    }
  }

  return false;
};
