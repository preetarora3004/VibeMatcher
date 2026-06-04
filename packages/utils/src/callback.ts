import { CallbacksOptions } from "next-auth";

export const callbacks: Partial<CallbacksOptions> = {
    async jwt({ token, user }) {
        if (user) {
            token.id = user.id;
        }

        return token;
    },

    async session({ session, token }) {
        if (session.user) {
            session.user.id = token.id as string;
        }

        return session;
    },
};
