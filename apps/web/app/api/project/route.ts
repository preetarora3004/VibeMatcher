import { NextRequest } from "next/server";
import { client } from "@workspace/database";
import { authOptions } from "@workspace/utils";
import { getServerSession } from "next-auth";
import WebSocket from "ws";
import "dotenv/config";

export async function POST(req: NextRequest) {
    const ws = new WebSocket(`ws://localhost:8080?${process.env.WS_SECRET}`);
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { prompt, name } = body ?? null;

    //validator

    if (!session || !session.user || !session.user.id) {
        return Response.json(
            {
                success: false,
                error: "Unauthorized access",
            },
            { status: 403 },
        );
    }

    try {
        const project = await client.project.create({
            data: {
                name,
                userId: session.user.id,
            },
        }); // roleback

        await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error("WebSocket connection timeout"));
            }, 5000);

            if (ws.readyState === WebSocket.OPEN) {
                console.log("K");
                console.log("inside");
                clearTimeout(timeout);

                ws.send(
                    JSON.stringify({
                        event: "worker",
                        id: project.id,
                        prompt,
                    }),
                );
                ws.close();
                console.log("Flag1");
                resolve(null);
            }

            ws.on("error", (error) => {
                console.log("Flag2");
                reject(error);
            });
        });

        return Response.json(
            {
                success: true,
                data: {
                    id: project.id,
                },
            },
            { status: 201 },
        );
    } catch (err) {
        return Response.json(
            {
                sucess: false,
                error: `Unable to created project ${err}`,
            },
            { status: 500 },
        );
    }
}
