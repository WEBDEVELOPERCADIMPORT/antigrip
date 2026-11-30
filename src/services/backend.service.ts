export interface BackendContentItem<T = Record<string, unknown>> {
  id: string;
  data: T;
  createdAt: string;
  updatedAt: string;
}

export interface BackendContentType {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface BackendListResponse<T = Record<string, unknown>> {
  status: string;
  message: string;
  website?: {
    id: string;
    name: string;
    domain: string;
  };
  contentType?: BackendContentType;
  filtersApplied?: Record<string, string>;
  items: BackendContentItem<T>[];
  meta?: {
    total: number;
    limit: number;
    page: number;
  };
}

export interface BackendSingleResponse<T = Record<string, unknown>> {
  status: string;
  message: string;
  item: BackendContentItem<T>;
}

export interface BackendTypesResponse {
  status: string;
  message: string;
  types: BackendContentType[];
}

export type BackendFilterValue = string | number | boolean;
export type BackendFilters = Record<string, BackendFilterValue>;

function getBackendConfig(): { baseUrl: string; apiKey: string } {
  const baseUrl = import.meta.env.BACKEND_API_URL?.replace(/\/+$/, '');
  const apiKey = import.meta.env.BACKEND_API_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error(
      'Missing backend configuration: BACKEND_API_URL and BACKEND_API_KEY must be set.'
    );
  }

  return { baseUrl, apiKey };
}

function buildUrl(path: string, filters?: BackendFilters): string {
  const { baseUrl } = getBackendConfig();
  const normalizedPath = path.replace(/^\/+/, '');
  const url = new URL(`${baseUrl}/${normalizedPath}`);

  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function request<T>(path: string, filters?: BackendFilters): Promise<T> {
  const { apiKey } = getBackendConfig();
  const url = buildUrl(path, filters);

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-api-key': apiKey,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new BackendApiError(
      `Backend API request failed (${response.status} ${response.statusText}) for ${path}${errorBody ? `: ${errorBody}` : ''}`,
      response.status
    );
  }

  return (await response.json()) as T;
}

export class BackendApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'BackendApiError';
    this.status = status;
  }
}

/**
 * Central client for the Cadimport Web Admin System REST API.
 */
export const backendService = {
  /**
   * Lists published items for a content type, with optional dynamic field filters.
   * GET /api/v1/content/:contentType?key=value
   */
  async getContentItems<T = Record<string, unknown>>(
    contentType: string,
    filters?: BackendFilters
  ): Promise<BackendContentItem<T>[]> {
    const response = await request<BackendListResponse<T>>(
      `content/${encodeURIComponent(contentType)}`,
      filters
    );
    return response.items ?? [];
  },

  /**
   * Gets a single published item by its backend ID.
   * GET /api/v1/content/:contentType/:itemId
   */
  async getContentItemById<T = Record<string, unknown>>(
    contentType: string,
    itemId: string
  ): Promise<BackendContentItem<T> | null> {
    try {
      const response = await request<
        BackendSingleResponse<T> & { data?: BackendContentItem<T> }
      >(
        `content/${encodeURIComponent(contentType)}/${encodeURIComponent(itemId)}`
      );
      return response.item ?? response.data ?? null;
    } catch (error) {
      if (error instanceof BackendApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  },

  /**
   * Lists all available content type schemas.
   * GET /api/v1/content/types
   */
  async getContentTypes(): Promise<BackendContentType[]> {
    const response = await request<BackendTypesResponse>('content/types');
    return response.types ?? [];
  },
};
