type Bucket = number[]

const buckets = new Map<string, Bucket>()

const maxBuckets = 5000

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const recent = (buckets.get(key) ?? []).filter((time) => now - time < windowMs)
  if (recent.length >= limit) {
    buckets.set(key, recent)
    return false
  }
  recent.push(now)
  buckets.set(key, recent)
  if (buckets.size > maxBuckets) {
    for (const [storedKey, times] of buckets) {
      if (times.every((time) => now - time >= windowMs)) buckets.delete(storedKey)
    }
  }
  return true
}
