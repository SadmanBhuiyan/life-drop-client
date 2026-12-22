import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { ObjectId } from "mongodb";
import { client, db } from "@/lib/db";

// Next.js imports route handlers while building, before real env values may
// exist locally. This placeholder only covers the build step; at runtime a
// missing BETTER_AUTH_SECRET still raises Better Auth's normal error.
const buildTimeSecret =
  "life-drop-build-only-placeholder-not-for-production-use";
const secret =
  process.env.BETTER_AUTH_SECRET ||
  (process.env.NEXT_PHASE === "phase-production-build"
    ? buildTimeSecret
    : undefined);

export const auth = betterAuth({
  secret,
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000",
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      role: {
        type: ["donor", "volunteer", "admin"],
        required: false,
        defaultValue: "donor",
        input: false,
      },
      bloodGroup: {
        type: "string",
        required: false,
        input: true,
      },
      district: {
        type: "string",
        required: false,
        input: true,
      },
      upazila: {
        type: "string",
        required: false,
        input: true,
      },
      status: {
        type: ["active", "blocked"],
        required: false,
        defaultValue: "active",
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          // Blocked accounts cannot create a new session.
          const user = await db
            .collection("user")
            .findOne({ _id: new ObjectId(session.userId) });

          if (user?.status === "blocked") {
            throw new APIError("FORBIDDEN", {
              message:
                "Your account has been blocked. Please contact Life Drop support.",
            });
          }
        },
      },
    },
    user: {
      create: {
        before: async (user) => {
          // Every public sign-up starts as an active donor.
          return {
            data: {
              ...user,
              role: "donor",
              status: "active",
            },
          };
        },
      },
      update: {
        before: async (user) => {
          // Users may edit their profile, but never their role or status.
          const data = { ...user };
          delete data.role;
          delete data.status;
          return { data };
        },
      },
    },
  },
  // Covers local development, the canonical Vercel alias and preview URLs.
  trustedOrigins: [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    "http://localhost:3000",
    "https://life-drop*.vercel.app",
  ].filter(Boolean),
  plugins: [
    jwt({
      jwt: {
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        }),
      },
    }),
  ],
});
