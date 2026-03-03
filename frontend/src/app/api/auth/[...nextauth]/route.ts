import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"

// Example placeholder handling if user hasn't set up the keys yet
const clientId = process.env.GOOGLE_CLIENT_ID || "PLACEHOLDER_ID"
const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "PLACEHOLDER_SECRET"

const handler = NextAuth({
    providers: [
        GoogleProvider({
            clientId: clientId,
            clientSecret: clientSecret,
        }),
    ],
    pages: {
        signIn: '/', // we will use a modal or just let the default handle it and redirect to home
    },
    callbacks: {
        async session({ session, token, user }) {
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET || "your-development-secret-key-12345",
})

export { handler as GET, handler as POST }
