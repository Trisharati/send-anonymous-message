import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "text ",
          placeholder: "jsmith@getMaxListeners.com",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials: any): Promise<any> {
        await dbConnect();
        try {
          const user = await UserModel.findOne({
            $or: [
              { email: credentials.identifier },
              { username: credentials.identifier },
            ],
          });
          if (!user) {
            throw new Error("No user found");
          }
          if (!user.isVerified) {
            throw new Error("Please verify your account");
          }
          const isMatched = await bcrypt.compare(
            credentials.password,
            user.password,
          );
          if (isMatched) {
            console.log("options.ts -- user found");
            return user;
          } else throw new Error("Incorrect password");
        } catch (error: any) {
          throw new Error(error);
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // NextAuth automatically signs this JWT with NEXTAUTH_SECRET
      //this user is returned by authorize function of provider      
      if (user) {
        token._id = user?._id; //Types/next-auth is created for this because it is not allowing to alter
        token.isVerified = user.isVerified;
        token.isAcceptingMessage = user.isAcceptingMessage;
        token.username = user.username;
        console.log("✅ Token updated with user data:", token);
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user._id = token._id;
        session.user.isVerified = token.isVerified;
        session.user.isAcceptingMessage = token.isAcceptingMessage;
        session.user.username = token.username;
        console.log('✅ Session populated with token data:', session)
      }
      return session;
    },
  },
  pages: {
    signIn: "/sign-in", //page design is controlled by NextAuth
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
