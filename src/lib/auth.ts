import { PrismaAdapter } from "@auth/prisma-adapter"
import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { Adapter } from "next-auth/adapters"
import prisma from "@/lib/prisma"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  session: {
    strategy: "jwt" as const,
    maxAge: process.env.NODE_ENV === "development" ? 30 * 24 * 60 * 60 : 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email) return null

          // Guest/Admin Bypass (Instant for local testing)
          // Bypassing DB check to avoid SocketTimeouts during login
          if (credentials.email === "admin@flowlo.com" && 
              credentials.password === "password") {
            return {
              id: "cl-admin-123",
              email: "admin@flowlo.com",
              name: "Flowlo Admin",
              image: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
            }
          }

          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          })

          if (!user) return null

          // In a real app, hash and check passwords. 
          return user
        } catch (error) {
          console.error("Authorize error:", error)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id
      }
      return token
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
}
