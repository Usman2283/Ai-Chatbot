from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from app.chatbot import ask_question

app = FastAPI()
app.mount("/static", StaticFiles(directory="app/static"), name="static")
# Allow frontend JS to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/ask")
async def ask(request: Request):
    data = await request.json()
    question = data.get("question")
    answer = ask_question(question)
    return {"answer": answer}

@app.get("/")
async def get_index():
    # Make sure index.html is in the same folder as main.py 
    # or provide the correct path
    return FileResponse("app/index.html")