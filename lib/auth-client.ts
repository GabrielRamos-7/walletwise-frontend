import { createAuthClient } from "better-auth/react"
import { stripeClient } from "@better-auth/stripe/client"
import { emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins"

export const authClient = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    plugins: [
        // Mirrors the API's `user.additionalFields`, so updateUser accepts them.
        inferAdditionalFields({ user: { timeZone: { type: "string", required: false } } }),
        // Email verification and password reset by 6-digit code.
        emailOTPClient(),
        // Subscription management (checkout, billing portal, cancel...).
        stripeClient({ subscription: true }),
    ],
})
