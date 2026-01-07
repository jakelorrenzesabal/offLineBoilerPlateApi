// dummyEmbeddings.js
class DummyEmbeddings {
  // embedDocuments returns random vectors for similarity search
  async embedDocuments(texts) {
    return texts.map(() => Array.from({ length: 768 }, () => Math.random()));
  }

  // embedQuery returns a random vector
  async embedQuery(_text) {
    return Array.from({ length: 768 }, () => Math.random());
  }
}

module.exports = DummyEmbeddings;