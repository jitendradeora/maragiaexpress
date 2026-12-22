export async function register() {
  if (process.env.NEXT_RUNTIME === "edge") return

  const http = await import("node:http")
  const fs = await import("node:fs")
  const path = await import("node:path")
  const zlib = await import("node:zlib")
  const response = http.ServerResponse.prototype as typeof http.ServerResponse.prototype & {
    __maragia404?: boolean
  }
  if (response.__maragia404) return
  response.__maragia404 = true

  const notFoundFile = path.join(process.cwd(), ".next", "server", "app", "_not-found.html")
  let designedNotFound: Buffer | null = null
  try {
    designedNotFound = fs.readFileSync(notFoundFile)
  } catch {
    designedNotFound = null
  }

  const buffered = new WeakMap<import("node:http").ServerResponse, Buffer[]>()
  const originalWrite = http.ServerResponse.prototype.write
  const originalEnd = http.ServerResponse.prototype.end
  const originalWriteHead = http.ServerResponse.prototype.writeHead
  const errorMarker = "<html id=\"__next_error__\">"

  function toBuffer(chunk: unknown, encoding?: BufferEncoding) {
    if (Buffer.isBuffer(chunk)) return chunk
    if (chunk instanceof Uint8Array) return Buffer.from(chunk)
    return Buffer.from(String(chunk), encoding ?? "utf8")
  }

  function decodeBody(body: Buffer) {
    if (body.length >= 2 && body[0] === 0x1f && body[1] === 0x8b) {
      try {
        return zlib.gunzipSync(body)
      } catch {
        return body
      }
    }
    return body
  }

  function holdNotFound(response: import("node:http").ServerResponse & { __hold404?: boolean }) {
    if (designedNotFound && response.statusCode === 404 && !response.headersSent) {
      response.__hold404 = true
    }
  }

  function sendDesigned(
    response: import("node:http").ServerResponse,
    body: Buffer,
    done?: (error: Error | null | undefined) => void,
  ) {
    response.setHeader("content-type", "text/html; charset=utf-8")
    response.removeHeader("content-encoding")
    response.removeHeader("transfer-encoding")
    response.setHeader("content-length", designedNotFound ? designedNotFound.length : body.length)
    originalWriteHead.call(response, 404)
    return originalEnd.call(response, body, done as never)
  }

  http.ServerResponse.prototype.writeHead = function writeHead(
    this: import("node:http").ServerResponse & { __hold404?: boolean },
    statusCode: number,
  ) {
    if (statusCode === 404 && designedNotFound && !this.headersSent) {
      this.statusCode = 404
      this.__hold404 = true
      return this
    }
    return originalWriteHead.apply(this, arguments as unknown as Parameters<typeof originalWriteHead>)
  }

  http.ServerResponse.prototype.write = function write(
    this: import("node:http").ServerResponse & { __hold404?: boolean },
    chunk: unknown,
    encoding?: BufferEncoding | ((error: Error | null | undefined) => void),
    callback?: (error: Error | null | undefined) => void,
  ) {
    holdNotFound(this)
    if (this.__hold404 && chunk) {
      const list = buffered.get(this) ?? []
      list.push(toBuffer(chunk, typeof encoding === "string" ? encoding : undefined))
      buffered.set(this, list)
      if (typeof encoding === "function") encoding(null)
      else if (typeof callback === "function") callback(null)
      return true
    }
    return originalWrite.call(this, chunk as never, encoding as never, callback as never)
  }

  http.ServerResponse.prototype.end = function end(
    this: import("node:http").ServerResponse & { __hold404?: boolean; req?: { method?: string } },
    chunk?: unknown,
    encoding?: BufferEncoding | (() => void),
    callback?: () => void,
  ) {
    holdNotFound(this)
    if ((this.__hold404 || this.statusCode === 404) && designedNotFound) {
      const list = buffered.get(this) ?? []
      if (chunk) list.push(toBuffer(chunk, typeof encoding === "string" ? encoding : undefined))
      buffered.delete(this)
      const incoming = Buffer.concat(list)
      const done = typeof callback === "function" ? callback : typeof encoding === "function" ? encoding : undefined
      const method = this.req?.method ?? "GET"
      if (incoming.length === 0 && method === "HEAD") {
        return sendDesigned(this, Buffer.alloc(0), done)
      }
      const decoded = decodeBody(incoming)
      if (decoded.includes(errorMarker)) {
        return sendDesigned(this, designedNotFound, done)
      }
      this.setHeader("content-length", incoming.length)
      originalWriteHead.call(this, 404)
      return originalEnd.call(this, incoming, done as never)
    }
    return originalEnd.call(this, chunk as never, encoding as never, callback as never)
  }
}
