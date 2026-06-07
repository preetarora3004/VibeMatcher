import ModelClient from "@azure-rest/ai-inference";
import { AzureKeyCredential } from "@azure/core-auth";
import { createSseStream } from "@azure/core-sse";
import { createRestError } from "@azure-rest/core-client";
import type { IncomingMessage } from "http";
import 'dotenv/config';
import { SYSTEM_PROMPT } from "./prompt/prompt.js";

const token = process.env.GITHUB_TOKEN;
const endpoint = "https://models.github.ai/inference";
const model = "openai/gpt-4.1";

export async function generateProject(prompt: string) {
    if (!token) {
        throw new Error("API key missing");
    }

    const client = ModelClient(
        endpoint,
        new AzureKeyCredential(token)
    );

    const response = await client
        .path("/chat/completions")
        .post({
            body: {
                stream: true,
                model,
                temperature: 0.2,
                top_p: 1,
                messages: [
                    {
                        role: "system",
                        content: SYSTEM_PROMPT
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ]
            }
        }).asNodeStream()

    if (response.status !== "200") {
        throw createRestError(response);
    }

    const stream = response.body;
    if (!stream) {
        throw new Error("Empty stream");
    }

    const sseStream = createSseStream(stream as IncomingMessage);

    let fullText = "";

    for await (const event of sseStream) {
        if (!event.data) continue;
        if (event.data === "[DONE]") break;

        const chunk = JSON.parse(event.data);

        for (const choice of chunk.choices ?? []) {
            const token = choice.delta?.content;
            if (token) {
                process.stdout.write(token);
                fullText += token;
            }
        }
    }

    process.stdout.write("\n");

    if (!fullText.trim()) {
        throw new Error("Model returned empty response");
    }

    return JSON.parse(fullText);
}

await generateProject("Create a simple website for me")
