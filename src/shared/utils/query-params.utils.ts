/**
 * Builds a URL query string from an object, omitting undefined values.
 */
export function buildQueryString(
  params: Record<string, string | number | boolean | undefined>,
): string {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== '',
  );

  if (entries.length === 0) return '';

  const queryParts = entries.map(([key, value]) => {
    return `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`;
  });

  return `?${queryParts.join('&')}`;
}

/**
 * Merges common list query params into a flat record for use in requests.
 */
export function buildListQueryParams(params: {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  [key: string]: string | number | boolean | undefined;
}): Record<string, string | number | boolean | undefined> {
  const result: Record<string, string | number | boolean | undefined> = {};

  if (params.page !== undefined) result['page'] = params.page;
  if (params.per_page !== undefined) result['per_page'] = params.per_page;
  if (params.search) result['search'] = params.search;
  if (params.order) result['order'] = params.order;
  if (params.include) result['include'] = params.include;

  // Include any additional dynamic params
  for (const [key, value] of Object.entries(params)) {
    if (!['page', 'per_page', 'search', 'order', 'include'].includes(key)) {
      if (value !== undefined) {
        result[key] = value;
      }
    }
  }

  return result;
}
