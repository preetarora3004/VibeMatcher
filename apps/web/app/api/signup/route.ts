import { NextRequest } from "next/server";
import { client } from "@workspace/database";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

export async function POST(req: NextRequest) {
    const body = await req.json();
    const { username, password } = body;

    //validator

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const isUser = await client.user.findUnique({
            where: {
                username: username,
            },
        });

        if (isUser && isUser.id) {
            return Response.json(
                {
                    success: false,
                    error: "User already exists",
                },
                { status: 409 },
            );
        }

        const user = await client.user.create({
            data: {
                username,
                password: hashedPassword,
            },
        });

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username,
            },
            "4000",
        );

        return Response.json(
            {
                success: true,
                data: {
                    token,
                },
            },
            { status: 201 },
        );
    } catch (err) {
        return Response.json(
            {
                success: false,
                error: `Unable to create user ${err}`,
            },
            { status: 500 },
        );
    }
}
