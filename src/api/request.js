const REQUEST_TIMEOUT_MS = 20000

function buildUrl(credentials, method) {
  const apiUrl = credentials.apiUrl.replace(/\/$/, '')
  return `${apiUrl}/waInstance${credentials.idInstance}/${method}/${credentials.apiTokenInstance}`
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
      data?.message ||
      data?.error ||
      data?.reason ||
      `GREEN-API вернул ошибку ${response.status}`
    throw new Error(message)
  }

  return data
}

export async function request(credentials, method, options = {}) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const { body, headers, ...rest } = options
    const response = await fetch(buildUrl(credentials, method), {
      ...rest,
      method: rest.method || (body ? 'POST' : 'GET'),
      headers: body
        ? { 'Content-Type': 'application/json', ...headers }
        : headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    return parseResponse(response)
  } catch (error) {
    const isNetworkError =
      !(error instanceof Error) ||
      error.name === 'AbortError' ||
      error.name === 'TypeError'

    if (!isNetworkError) {
      throw error
    }

    throw new Error('Не удалось связаться с GREEN-API. Проверьте apiUrl и интернет.')
  } finally {
    clearTimeout(timeoutId)
  }
}
