# 📄 Semantic Search & QA over Policy Documents

A **Semantic Search and Question Answering system** built with **TypeScript, Vite, and Gemini API**, powered by a backend that indexes **policy PDF documents** using **Hugging Face sentence-transformer embeddings**.  

The system allows users to upload documents, search semantically, and get precise answers extracted via a **Retrieval-Augmented Generation (RAG) pipeline**.

---

Project-Link --- https://project2updated.pages.dev/

---

## 🚀 Features
- 🔍 **Semantic Search** over uploaded policy documents  
- 🤖 **Retrieval-Augmented Generation (RAG)** using Gemini API  
- 📑 **PDF Upload & Processing**  
- ⚡ **FastAPI backend** for embeddings & indexing  
- 🎨 **Frontend** in React + TypeScript with Vite  

---

## 🛠️ Tech Stack
- **Frontend:** React, TypeScript, Vite  
- **Backend:** FastAPI (Python)  
- **AI Models:** Hugging Face Transformers (sentence-transformers)  
- **LLM API:** Google Gemini API  
- **Other:** Node.js, npm  

---

## 📂 Project Structure
```
├── components/          # UI Components (AnswerCard, SearchBar, FileUpload, etc.)
├── services/            # API service handlers (Gemini API integration)
├── App.tsx              # Main React app
├── index.tsx            # Entry point
├── index.html           # Root HTML
├── types.ts             # TypeScript types
├── vite.config.ts       # Vite config
├── tsconfig.json        # TypeScript config
├── package.json         # Dependencies
└── backend/             # FastAPI backend (for embeddings & retrieval)
```

---

## ⚙️ Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/policy-semantic-search.git
cd policy-semantic-search
```

### 2. Install frontend dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env.local` file in the root directory:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
BACKEND_URL=http://localhost:8000
```

### 4. Run the frontend
```bash
npm run dev
```

### 5. Run the backend (FastAPI)
Navigate to backend folder:
```bash
uvicorn main:app --reload --port 8000
```

---

## 📌 Usage
1. Upload a **policy document (PDF)** from the frontend.  
2. Enter a **query/question** in the search bar.  
3. The system fetches the most relevant passages using **semantic embeddings**.  
4. The Gemini API generates a **context-aware answer**.  

---

## 🧩 Future Improvements
- Support for multiple file formats (Word, TXT)  
- Improved ranking with hybrid search (BM25 + embeddings)  
- Dashboard for document management  
- Deployment on cloud (AWS/GCP/Azure)  

---

## 📜 License
MIT License © 2025 [Your Name]  


## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
