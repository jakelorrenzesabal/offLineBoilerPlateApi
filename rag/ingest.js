import { OpenAIEmbeddings } from "@langchain/openai";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import fs from "fs";

const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY
});

const docs = fs.readFileSync("./rag-data/error-codes.md", "utf8");

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 50
});

const chunks = await splitter.createDocuments([docs]);

export const vectorStore = await MemoryVectorStore.fromDocuments(
  chunks,
  embeddings
);