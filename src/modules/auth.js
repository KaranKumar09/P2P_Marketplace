import ConnectToDatabase from "@/modules/mongodb";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

const authOptions = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
      httpOptions: {
        timeout: 40000, // 40 seconds for OAuth callback
      },
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            throw new Error("Please provide email and password");
          }

          const { db, error } = await ConnectToDatabase();
          
          if (error || !db) {
            throw new Error("Database connection failed");
          }

          const users = db.collection("Users");
          const user = await users.findOne({ email: credentials.email });

          if (!user) {
            throw new Error("No user found with this email");
          }

          // Check if user has a password (not OAuth only)
          if (!user.password) {
            throw new Error("Please sign in with Google");
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            throw new Error("Invalid password");
          }

          // Check if user is active
          if (user.status === "inactive" || user.status === "banned") {
            throw new Error("Your account has been deactivated");
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            image: user.image || null,
            role: user.role || "user",
            isAdmin: user.isAdmin || false,
          };
        } catch (error) {
          console.error("[Auth] Credentials sign in error:", error.message);
          throw new Error(error.message);
        }
      }
    }),
  ],
  callbacks: {
    signIn: async ({ user, account }) => {
      try {
        const { db, error } = await ConnectToDatabase();

        if (error || !db) {
          console.error("[Auth] Database unavailable:", error);
          // Allow sign in with JWT even if DB is down temporarily
          // User will be created/updated when DB comes back online
          return true;
        }

        const loginProvider = account.provider;

        if (loginProvider === "google") {
          const users = db.collection("Users");
          const userExists = await users.findOne({
            email: user.email
          });

          if (!userExists) {
            try {
              const newUser = {
                name: user.name,
                email: user.email,
                image: user.image,
                createdAt: new Date().toISOString().split("T")[0],
                role: "user",
                isAdmin: false,
                status: "active",
                provider: "google",
              };

              await users.insertOne(newUser);
              console.log(`[Auth] New user created: ${user.email}`);
            } catch (insertError) {
              console.error("[Auth] Failed to create user:", insertError.message);
              // Still allow login - user doc will be created on next successful DB connection
            }
          } else {
            // Update last login for existing users
            try {
              await users.updateOne(
                { email: user.email },
                { $set: { lastLogin: new Date().toISOString() } }
              );
            } catch (updateError) {
              console.error("[Auth] Failed to update last login:", updateError.message);
            }
          }
          return true;
        }
        
        // For credentials provider, user is already validated in authorize
        if (loginProvider === "credentials") {
          const users = db.collection("Users");
          try {
            await users.updateOne(
              { email: user.email },
              { $set: { lastLogin: new Date().toISOString() } }
            );
          } catch (updateError) {
            console.error("[Auth] Failed to update last login:", updateError.message);
          }
          return true;
        }
        
        return true;
      } catch (error) {
        console.error("[Auth] SignIn callback error:", error.message);
        // Don't block sign-in due to DB errors - allow graceful degradation
        return true;
      }
    },

    session: async({ session, token }) => {
      session.user = token;
      return session;
    },

    jwt: async({ token, user, trigger, session }) => {
      if (trigger === "update") {
        return {
          ...token,
          ...session.user,
        }
      }
      return {
        ...token,
        ...user,
      }
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export { authOptions };