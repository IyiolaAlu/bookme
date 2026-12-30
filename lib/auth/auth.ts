import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { headers } from "next/headers";
import { sendWelcomeEmail } from "../email";




const client = new MongoClient(process.env.MONGODB_URI!)
const db = client.db()
export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false
      }
    }
  },
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          try {
            await sendWelcomeEmail({
              email: user.email,
              name: user.name,
            });
          } catch (error) {
            console.error("Welcome email failed:", error);
          }
        },
      },
    },
  },

});

export async function getSession() {
  const result = await auth.api.getSession({
    headers: await headers()
  })
  return result
}