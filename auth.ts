/**
 * Auth.js v5 configuration: email + password (credentials provider) with
 * database-backed sessions.
 *
 * Why "jwt" strategy with a custom encode/decode instead of the Prisma
 * adapter's "database" strategy: Auth.js refuses the database strategy when
 * credentials is the only provider. So the cookie carries an opaque random
 * token (not a JWT) and `lib/session-store.ts` keeps the real session in the
 * `Session` table. Every request looks the token up, so logging out,
 * deactivating a user or resetting their password ends their sessions at once.
 *
 * Node.js runtime only (Prisma). `middleware.ts` must not import this file.
 */
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { loginSchema } from "@/lib/auth-schemas";
import { prisma } from "@/lib/db";
import { attemptLogin, type LoginStore } from "@/lib/login";
import { secureCookies } from "@/lib/production-env";
import { clientIp } from "@/lib/rate-limit";
import {
  SESSION_MAX_AGE_SECONDS,
  SESSION_UPDATE_AGE_SECONDS,
  createSession,
  deleteSession,
  extendSession,
  findSession,
  shouldExtendSession,
} from "@/lib/session-store";

/** Too many failed attempts for this email or IP. */
export class LockedOutError extends CredentialsSignin {
  code = "locked";
  readonly retryAt: Date;

  constructor(retryAt: Date) {
    super("Too many failed login attempts");
    this.retryAt = retryAt;
  }
}

const prismaLoginStore: LoginStore = {
  async findUserByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, role: true, active: true, passwordHash: true },
    });
  },
  async recentAttempts(email, ip, since) {
    const select = { success: true, createdAt: true } as const;
    const [byEmail, byIp] = await Promise.all([
      prisma.loginAttempt.findMany({ where: { email, createdAt: { gt: since } }, select }),
      prisma.loginAttempt.findMany({ where: { ip, createdAt: { gt: since } }, select }),
    ]);
    return { byEmail, byIp };
  },
  async recordAttempt(attempt) {
    await prisma.loginAttempt.create({ data: attempt });
  },
  async markLoggedIn(userId, at) {
    await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: at } });
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login", error: "/login" },
  // HTTPS-only `__Secure-` cookies when AUTH_URL is https:// (always on Railway).
  useSecureCookies: secureCookies(process.env),
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
    updateAge: SESSION_UPDATE_AGE_SECONDS,
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const result = await attemptLogin(
          { ...parsed.data, ip: clientIp(request.headers) },
          prismaLoginStore,
          new Date(),
        );
        if (result.ok) return result.user;
        if (result.reason === "locked") throw new LockedOutError(result.retryAt);
        return null;
      },
    }),
  ],
  jwt: {
    maxAge: SESSION_MAX_AGE_SECONDS,
    // Called after sign-in (no session yet → create one) and on every session
    // read (keep the same token, extending its expiry at most once a day).
    async encode({ token }) {
      if (!token?.sub) throw new Error("Cannot create a session without a user id");
      const now = new Date();
      if (typeof token.sessionToken === "string") {
        if (typeof token.sessionExpires === "string" && shouldExtendSession(new Date(token.sessionExpires), now)) {
          await extendSession(token.sessionToken, now);
        }
        return token.sessionToken;
      }
      return createSession(token.sub, now);
    },
    async decode({ token }) {
      if (!token) return null;
      const session = await findSession(token, new Date());
      if (!session) return null;
      const { user } = session;
      return {
        sub: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        sessionToken: session.sessionToken,
        sessionExpires: session.expires.toISOString(),
      };
    },
  },
  callbacks: {
    jwt({ token, user }) {
      // On sign-in `user` is what authorize() returned.
      if (user?.id) {
        token.sub = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub && token.role) {
        session.user = {
          ...session.user,
          id: token.sub,
          name: token.name ?? "",
          email: token.email ?? "",
          role: token.role,
        };
      }
      return session;
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && typeof message.token?.sessionToken === "string") {
        await deleteSession(message.token.sessionToken);
      }
    },
  },
});
