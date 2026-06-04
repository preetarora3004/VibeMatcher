import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import FacebookProvider from "next-auth/providers/facebook";
import CredentialsProvider from "next-auth/providers/credentials";

import bcrypt from "bcrypt";
import { client } from "@workspace/database";
import { User } from "next-auth";

export const providers = [
    GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    GithubProvider({
        clientId: process.env.GITHUB_CLIENT_ID!,
        clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),

    FacebookProvider({
        clientId: process.env.FACEBOOK_CLIENT_ID!,
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    }),

    CredentialsProvider({
        name: "Credentials",

        credentials: {
            username: {
                label: "Username",
                type: "email",
            },
            password: {
                label: "Password",
                type: "password",
            },
        },

        async authorize(credentials) {
            if (!credentials?.username || !credentials?.password) {
                throw new Error("Missing credentials");
            }

            const user = await client.user.findUnique({
                where: {
                    username: credentials.username,
                },
            });

            if (!user || !user.password) {
                throw new Error("User not found");
            }

            const isValidPassword = await bcrypt.compare(
                credentials.password,
                user.password,
            );

            if (!isValidPassword) {
                throw new Error("Invalid password");
            }

            return {
                id: user.id,
                username: user.username,
            } as User;
        },
    }),
];
