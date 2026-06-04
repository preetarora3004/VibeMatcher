import { NextRequest } from "next/server";
import { client } from "@workspace/database";
import { authOptions } from "@workspace/utils";
import { getServerSession } from "next-auth";

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { name } = body ?? null;

    if (!session || !session.user || !session.user!.id) {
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
        });

        return Response.json({
            success: true,
            data: {
                id: project.id,
            },
        });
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
