const DUMMYJSON_BASE_URL =
  process.env.DUMMYJSON_BASE_URL || "https://dummyjson.com";
const REQUEST_TIMEOUT_MS = Number(process.env.DUMMYJSON_TIMEOUT_MS) || 15000;
const MAX_RETRIES = Number(process.env.DUMMYJSON_MAX_RETRIES) || 2;
const RETRY_BASE_DELAY_MS = 400;

const RETRYABLE_ERROR_CODES = new Set([
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
  "UND_ERR_SOCKET",
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
]);

const RETRYABLE_HTTP_STATUSES = new Set([429, 502, 503, 504]);

class ExternalApiError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = "ExternalApiError";
    this.statusCode = statusCode;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTimeoutError(error) {
  const code = error && error.cause ? error.cause.code : undefined;
  return (
    error.name === "AbortError" ||
    error.name === "TimeoutError" ||
    code === "UND_ERR_CONNECT_TIMEOUT" ||
    code === "UND_ERR_HEADERS_TIMEOUT" ||
    code === "UND_ERR_BODY_TIMEOUT" ||
    code === "ETIMEDOUT"
  );
}

function isRetryableNetworkError(error) {
  if (isTimeoutError(error)) {
    return true;
  }
  const code = error && error.cause ? error.cause.code : error.code;
  return Boolean(code && RETRYABLE_ERROR_CODES.has(code));
}

async function fetchJson(url) {
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, { signal: controller.signal });

      if (response.status === 404) {
        throw new ExternalApiError("Product not found.", 404);
      }

      if (!response.ok) {
        if (
          RETRYABLE_HTTP_STATUSES.has(response.status) &&
          attempt < MAX_RETRIES
        ) {
          lastError = new ExternalApiError(
            `DummyJSON API responded with status ${response.status}.`,
            502
          );
          await delay(RETRY_BASE_DELAY_MS * (attempt + 1));
          continue;
        }
        throw new ExternalApiError(
          `DummyJSON API responded with status ${response.status}.`,
          502
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ExternalApiError) {
        throw error;
      }

      lastError = error;
      if (isRetryableNetworkError(error) && attempt < MAX_RETRIES) {
        const reason =
          (error.cause && error.cause.code) || error.name || "network error";
        console.warn(
          `[WARN] DummyJSON request failed (${reason}), retrying (${attempt + 1}/${MAX_RETRIES}): ${url}`
        );
        await delay(RETRY_BASE_DELAY_MS * (attempt + 1));
        continue;
      }
      break;
    } finally {
      clearTimeout(timeout);
    }
  }

  if (lastError && isTimeoutError(lastError)) {
    throw new ExternalApiError(
      "Request to DummyJSON API timed out. Please try again.",
      504
    );
  }

  throw new ExternalApiError(
    "Unable to reach DummyJSON product service. Please try again later.",
    502
  );
}

async function getAllProducts() {
  return fetchJson(`${DUMMYJSON_BASE_URL}/products`);
}

async function getProductById(id) {
  return fetchJson(`${DUMMYJSON_BASE_URL}/products/${encodeURIComponent(id)}`);
}

async function searchProducts(query) {
  return fetchJson(
    `${DUMMYJSON_BASE_URL}/products/search?q=${encodeURIComponent(query)}`
  );
}

module.exports = {
  ExternalApiError,
  getAllProducts,
  getProductById,
  searchProducts,
};
