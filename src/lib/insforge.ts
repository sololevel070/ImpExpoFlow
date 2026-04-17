/// <reference types="vite/client" />
import { createClient } from '@insforge/sdk'

const insforgeUrl = import.meta.env.VITE_INSFORGE_URL || 'http://localhost:54321'
const insforgeAnonKey = import.meta.env.VITE_INSFORGE_ANON_KEY || 'dummy_anon_key'

export const insforge = createClient({ baseUrl: insforgeUrl, anonKey: insforgeAnonKey })
