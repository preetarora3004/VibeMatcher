import WebSocket from "ws";
import { generateProject } from "@workspace/agent";

interface Job {
    prompt: string;
    projectId: string;
    socket: WebSocket;
}

const ws = new WebSocket("ws://localhost:8080?secret=3004"); //retry 
const queue: Array<Job> = [];

ws.on("open", () => {
    ws.send(
        JSON.stringify({
            event: "subscribe",
        }),
    );
});

ws.on("message", (data) => {
    let message = JSON.parse(data.toString());

    if (message.event === "job") {
        queue.push({
            prompt: message.prompt,
            socket: ws,
            projectId: message.projectId,
        });
    }
});

async function worker() {
    while (true) {
        const job = queue.shift();

        if (!job) {
            await new Promise((r) => setTimeout(r, 100));
            continue;
        }

        try {
            console.log("here");
            const result = await generateProject(job.prompt);

            job.socket.send(
                JSON.stringify({
                    event: "completed",
                    projectId: job.projectId,
                    files: result,
                }),
            );
        } catch (err) {
            console.error(err);

            job.socket.send(
                JSON.stringify({
                    event: "failed",
                    error: String(err),
                }),
            );
        }
    }
}
await worker();
