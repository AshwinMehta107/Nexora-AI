export async function readReply(response, onDelta) {
  if (!response.headers.get('content-type')?.includes('application/x-ndjson')) {
    return response.json().catch(() => ({}))
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) throw new Error('Reply interrupted. Please retry.')
      buffer += value
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        if (!line.trim()) continue
        const event = JSON.parse(line)
        if ('success' in event) return event
        if (event.delta) onDelta?.(event.delta)
      }
    }
  } finally {
    reader.releaseLock()
  }
}
