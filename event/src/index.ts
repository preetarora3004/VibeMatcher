import WebSocket, { WebSocketServer } from "ws";
import express from "express";
import { createServer, IncomingMessage } from "http";
import "dotenv/config";

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });
const PORT = process.env.PORT ?? 8080;
const client = new Map<WebSocket, ClientData>();
const worker = new Map<string, WebSocket>();

type ClientData = {
    projectId: string;
};

function sendJobs(prompt: string, projectId: string) {

    for (const [_, socket] of worker) { //For 1 worker
        socket.send(
            JSON.stringify({
                event: "job",
                projectId,
                prompt,
            }),
        );
    }
}

function broadCastMessage(event: string, projectId: string, files: any) {

    const id = projectId
    for (const [projectId, socket] of worker) {
        if (id === projectId) {
            socket.send(JSON.stringify({
                event: event,
                files: files,
                projectId: id
            }))
        }
    }
}

server.on("upgrade", (req, socket, head) => {

    try {
        wss.handleUpgrade(req, socket, head, (ws: WebSocket) => {
            ws.emit("connection", ws, req);
        });
    } catch {
        throw Error("Unable to upgrade");
    }
});

wss.on("connection", async (req: IncomingMessage, socket: WebSocket) => {

    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const token = url.searchParams.get("secret");

    if (token !== process.env.WS_SECRET) {
        socket.close();
        return;
    }

    socket.on("message", (data: string) => {

        let message;

        message = JSON.parse(data);
        client.set(socket, { projectId: message.id });

        if (message.event === "process creation") {
            socket.send(JSON.stringify(message.content)); //broadCast
        } else if (message.event === "worker") {
            sendJobs(message.prompt, message.id);
        }
        else if (message.event === "completed") {
            broadCastMessage(message.event, message.projectId, message.files)
        }
        else if(message.event === "subscribe") {
            worker.set("1", socket)
        }
    });
});

try {
    server.listen(PORT, () => {
        console.log(`Server is connected to the port ${PORT}`);
    });
} catch {
    process.exit(1);
}
