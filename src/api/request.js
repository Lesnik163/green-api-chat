const REQUEST_TIMEOUT_MS = 20000

function buildUrl(credentials, method, { query, pathSuffix } = {}) {
  const apiUrl = credentials.apiUrl.replace(/\/+$/, '')
  const suffix = pathSuffix == null ? '' : `/${encodeURIComponent(pathSuffix)}`
  const search = query ? `?${new URLSearchParams(query)}` : ''
  const { idInstance, apiTokenInstance } = credentials
  return `${apiUrl}/waInstance${encodeURIComponent(idInstance)}/${method}/${encodeURIComponent(apiTokenInstance)}${suffix}${search}`
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function parseResponse(response) {
  const text = await response.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const message =
      [data?.message, data?.error, data?.reason].find(
        (value) => typeof value === 'string' && value.trim(),
      ) ||
      `GREEN-API вернул ошибку ${response.status}`
    throw new ApiError(message, response.status)
  }

  if (text && data === null && text.trim() !== 'null') {
    throw new ApiError('GREEN-API вернул некорректный ответ.', response.status)
  }

  return data
}

export async function request(credentials, method, options = {}) {
  const {
    body,
    headers,
    query,
    pathSuffix,
    timeoutMs = REQUEST_TIMEOUT_MS,
    signal,
    ...rest
  } = options
  const timeout = AbortSignal.timeout(timeoutMs)
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout
  const hasBody = body !== undefined
  const requestHeaders = new Headers(headers)
  if (hasBody && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  try {
    const response = await fetch(buildUrl(credentials, method, { query, pathSuffix }), {
      ...rest,
      method: rest.method || (hasBody ? 'POST' : 'GET'),
      headers: requestHeaders,
      body: hasBody ? JSON.stringify(body) : undefined,
      signal: requestSignal,
      cache: 'no-store',
      redirect: 'error',
    })
    return await parseResponse(response)
  } catch (error) {
    if (signal?.aborted) {
      throw error
    }

    if (timeout.aborted) {
      throw new ApiError('GREEN-API не ответил вовремя. Попробуйте ещё раз.')
    }
    if (error instanceof TypeError) {
      throw new ApiError('Не удалось связаться с GREEN-API. Проверьте apiUrl и интернет.')
    }
    throw error
  }
}
