export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return

  const http = await import("node:http")
  const fs = await import("node:fs")
  const path = await import("node:path")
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

  function toBuffer(chunk: unknown, encoding?: BufferEncoding) {
    if (Buffer.isBuffer(chunk)) return chunk
    if (chunk instanceof Uint8Array) return Buffer.from(chunk)
    return Buffer.from(String(chunk), encoding ?? "utf8")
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
    this: import("node:http").ServerResponse & { __hold404?: boolean },
    chunk?: unknown,
    encoding?: BufferEncoding | (() => void),
    callback?: () => void,
  ) {
    if (this.__hold404 && designedNotFound) {
      const list = buffered.get(this) ?? []
      if (chunk) list.push(toBuffer(chunk, typeof encoding === "string" ? encoding : undefined))
      buffered.delete(this)
      const body = Buffer.concat(list)
      const replace = body.includes("<html id=\"__next_error__\">")
      const outgoing = replace ? designedNotFound : body
      if (replace) {
        this.setHeader("content-type", "text/html; charset=utf-8")
        this.removeHeader("content-encoding")
        this.removeHeader("transfer-encoding")
      }
      this.setHeader("content-length", outgoing.length)
      originalWriteHead.call(this, 404)
      const done = typeof callback === "function" ? callback : typeof encoding === "function" ? encoding : undefined
      return originalEnd.call(this, outgoing, done as never)
    }
    return originalEnd.call(this, chunk as never, encoding as never, callback as never)
  }
}
