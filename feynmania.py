import os
from collections import deque

import requests
from fastapi import FastAPI, Query, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel

app = FastAPI(title="FeynmanIA")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434/api/generate")
MODEL_NAME = os.getenv("OLLAMA_MODEL", "gemma3:1b")
MAX_HISTORY_ITEMS = 8
chat_history = deque(maxlen=MAX_HISTORY_ITEMS)


class PromptRequest(BaseModel):
    prompt: str


def call_ollama(prompt: str) -> dict:
    response = requests.post(
        OLLAMA_API_URL,
        json={"model": MODEL_NAME, "prompt": prompt, "stream": False},
        timeout=60,
    )
    response.raise_for_status()
    return response.json()


@app.get("/", response_class=HTMLResponse)
async def get_home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


@app.post("/ask")
def ask_question(request: PromptRequest):
    user_msg = request.prompt.strip()
    if not user_msg:
        return {"error": "Prompt cannot be empty."}

    context_lines = []
    for entry in chat_history:
        context_lines.append(f"User: {entry['user']}")
        context_lines.append(f"Assistant: {entry['response']}")

    context_lines.extend(
        [
            "System: Answer clearly and concisely. Use plain language when possible.",
            f"User: {user_msg}",
            "Assistant:",
        ]
    )
    prompt = "\n".join(context_lines)

    try:
        data = call_ollama(prompt)
    except requests.RequestException as exc:
        return {"error": "Unable to reach the local Ollama service.", "details": str(exc)}

    if "response" not in data:
        return {"error": "Unexpected model response.", "details": data}

    llm_reply = data["response"].strip()
    chat_history.append({"user": user_msg, "response": llm_reply})
    return {"response": llm_reply}


@app.get("/explain")
def explain_term(term: str = Query(..., min_length=1)):
    clean_term = term.strip()
    prompt = (
        "Explain the following concept in one concise sentence for a learner. "
        "Prefer a practical and accessible explanation.\n\n"
        f"Concept: {clean_term}"
    )

    try:
        data = call_ollama(prompt)
    except requests.RequestException as exc:
        return {"error": "Unable to reach the local Ollama service.", "details": str(exc)}

    if "response" not in data:
        return {"error": "Unexpected model response.", "details": data}

    return {"response": data["response"].strip()}
