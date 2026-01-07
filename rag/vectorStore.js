const fs = require('fs');
const path = require('path');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { MemoryVectorStore } = require('langchain/vectorstores/memory');
const DummyEmbeddings = require('./dummyEmbeddings');

let vectorStore;

async function initVectorStore() {
  if (vectorStore) return vectorStore;

  const files = ['user-manual.md', 'system-rules.md', 'error-codes.md'];
  let content = '';

  for (const file of files) {
    const filePath = path.join(__dirname, '../rag-data', file);
    if (fs.existsSync(filePath)) {
      content += fs.readFileSync(filePath, 'utf8') + '\n';
    }
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 50,
  });

  const docs = await splitter.createDocuments([content]);

  vectorStore = await MemoryVectorStore.fromDocuments(
    docs,
    new DummyEmbeddings() // ✅ fixed
  );

  return vectorStore;
}

module.exports = { initVectorStore };
