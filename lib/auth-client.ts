import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

export const authClient = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    // Mirrors the API's `user.additionalFields`, so updateUser accepts them.
    plugins: [inferAdditionalFields({ user: { timeZone: { type: "string", required: false } } })],
})
