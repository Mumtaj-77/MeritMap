const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api')
  .replace(/\/+$/, '');

export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Unable to reach MeritMap. Check that the API is running and try again.');
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'object' && payload?.error
      ? payload.error
      : `Request failed (${response.status})`;
    const details = typeof payload === 'object' && Array.isArray(payload?.details)
      ? payload.details.map((detail) => detail.message).join(', ')
      : '';
    throw new Error(details ? `${message}: ${details}` : message);
  }

  return payload;
}

export { API_BASE_URL };
