import WebSocket, { WebSocketServer } from "ws";
import express from "express";
import { createServer, IncomingMessage } from "http";
import "dotenv/config";

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });
const PORT = process.env.PORT ?? 8080;
const client = new Map<string, ClientData>();

type ClientData = {
    userId: string;
    socket: WebSocket;
};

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



    socket.on("message", (data: string) => {
        let message;
        message = JSON.parse(data);

        if (message.event === "Generating") {
            socket.send(JSON.stringify(message.content)); //broadCast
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
