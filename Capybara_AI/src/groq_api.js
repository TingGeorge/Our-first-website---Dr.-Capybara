const express = require("express");
const cors = require("cors");
const Groq = require("groq-sdk");
require("dotenv").config();

const app = express();
const PORT = 3011;

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(cors());
app.use(express.json({ limit: "20mb" }));

// Use moonshotai/kimi-k2-instruct-0905 for chat mode
app.post("/api/chat", async (req, res) => {
    const { messages } = req.body;

    try {
        const response = await groq.chat.completions.create({
            messages: messages,
            model: "moonshotai/kimi-k2-instruct-0905",
            temperature: 0.4,
            max_completion_tokens: 4096,
            top_p: 1,
            stream: true,
        });

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        for await (const chunk of response) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }

        res.write("data: [DONE]\n\n");
        res.end();
    } catch (error) {
        try {
            const response = await groq.chat.completions.create({
                messages: messages,
                model: "meta-llama/llama-4-scout-17b-16e-instruct",
                temperature: 0.4,
                max_completion_tokens: 4096,
                top_p: 1,
                stream: true,
            });

            // Set SSE headers for fallback model
            res.setHeader("Content-Type", "text/event-stream");
            res.setHeader("Cache-Control", "no-cache");
            res.setHeader("Connection", "keep-alive");

            for await (const chunk of response) {
                const content = chunk.choices[0]?.delta?.content || "";
                if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }

            res.write("data: [DONE]\n\n");
            res.end();
        } catch (error) {
            console.error("Error:", error);
            if (!res.headersSent) {
                res.status(500).json({ error: error.message });
            } else {
                res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
                res.end();
            }
        }
    }
});

// Use meta-llama/llama-4-maverick-17b-128e-instruct for interactive mode
app.post("/api/chatLlama4", async (req, res) => {
    const { messages } = req.body;

    try {
        const response = await groq.chat.completions.create({
            messages: messages,
            model: "meta-llama/llama-4-maverick-17b-128e-instruct",
            temperature: 0.4,
            max_completion_tokens: 4096,
            top_p: 1,
            stream: true,
        });

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        for await (const chunk of response) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }

        res.write("data: [DONE]\n\n");
        res.end();
    } catch (error) {
        try {
            const response = await groq.chat.completions.create({
                messages: messages,
                model: "meta-llama/llama-4-scout-17b-16e-instruct",
                temperature: 0.4,
                max_completion_tokens: 4096,
                top_p: 1,
                stream: true,
            });

            // Set SSE headers for fallback model
            res.setHeader("Content-Type", "text/event-stream");
            res.setHeader("Cache-Control", "no-cache");
            res.setHeader("Connection", "keep-alive");

            for await (const chunk of response) {
                const content = chunk.choices[0]?.delta?.content || "";
                if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }

            res.write("data: [DONE]\n\n");
            res.end();
        } catch (error) {
            console.error("Error:", error);
            if (!res.headersSent) {
                res.status(500).json({ error: error.message });
            } else {
                res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
                res.end();
            }
        }
    }
});

// Solve the problem that the LLM can only receive 5 images at most.
app.post("/api/describe", async (req, res) => {
    const { messages } = req.body;

    try {
        const response = await groq.chat.completions.create({
            messages: messages,
            model: "meta-llama/llama-4-scout-17b-16e-instruct",
            temperature: 0.4,
            max_completion_tokens: 4096,
            top_p: 1,
            stream: false,
        });

        res.json(response.choices[0]?.message?.content || "");
    } catch (error) {
        try {
            const response = await groq.chat.completions.create({
                messages: messages,
                model: "meta-llama/llama-4-maverick-17b-128e-instruct",
                temperature: 0.4,
                max_completion_tokens: 4096,
                top_p: 1,
                stream: false,
            });

            res.json(response.choices[0]?.message?.content || "");
        } catch (error) {
            console.error("Error:", error);
            res.status(500).json({ error: error.message });
        }
    }
});


app.listen(PORT, () => {
    console.log(`Groq API Server running at http://localhost:${PORT} => Using moonshotai/kimi-k2-instruct-0905 (chat mode)`);
    console.log(`Groq API Server running at http://localhost:${PORT} => Using meta-llama/llama-4-maverick-17b-128e-instruct (interactive mode)`);
    console.log(`Groq API Server running at http://localhost:${PORT} => Using meta-llama/llama-4-scout-17b-16e-instruct (describe images)`);
});