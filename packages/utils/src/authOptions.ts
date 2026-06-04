import { NextAuthOptions } from "next-auth";
import { providers } from "@workspace/utils/provider";

export const authOptions: NextAuthOptions = {
    providers,

    session: {
        strategy: "jwt",
    },

    pages: {
        signIn: "/signin",
        error: "/signin",
    },

    secret: process.env.NEXTAUTH_SECRET as string,
};
