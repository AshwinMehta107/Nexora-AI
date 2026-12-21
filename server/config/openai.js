import './env.js'
import { OpenAI } from 'openai'

const apiKey = process.env.OPENROUTER_API_KEY?.trim()
export const provider = 'OpenRouter'
export const model = process.env.OPENROUTER_MODEL?.trim() || 'openrouter/free'

const client = apiKey ? new OpenAI({
    apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
    timeout: 45000,
    maxRetries: 0,
}) : null

export default client
