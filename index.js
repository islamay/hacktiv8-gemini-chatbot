import "dotenv/config"
import cors from "cors"
import express from "express"
import { GoogleGenAI } from "@google/genai"
import path from "path"
import { fileURLToPath, pathToFileURL } from "url"

const app = express()

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })
const GEMINI_MODEL = "gemini-2.5-flash"

app.use(cors())
app.use(express.json())

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

app.use(express.static(path.join(dirname, 'public')))

app.post("/api/chat", async (req, res) => {
    const { conversation } = req.body

    try {
        if (!Array.isArray(conversation)) throw new Error("Messages must be an array");

        const contents = conversation.map(({ role, content }) => ({
            role,
            parts: [{ text: content }]
        }))

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        })

        res.status(200).json({ result: response.text })
    } catch (error) {
        console.log(error.message);

        res.status(500)
    }
})

const PORT = process.env.PORT || 3000
app.listen(PORT)