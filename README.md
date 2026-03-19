# FeynmanIA

Interactive explanation assistant built with **FastAPI**, a lightweight chat UI, and **local LLM pop-up explanations**.

## Why this project
FeynmanIA explores a simple but useful interaction pattern: ask a question, read the answer, then click one or more words to open concise contextual explanations in draggable pop-up windows.

It was designed as a product prototype for learning and knowledge exploration rather than a generic chatbot.

## Demo

![Main chat view](assets/screenshot_2.png)

## Features
- Lightweight web chat interface
- Local LLM responses through **Ollama**
- Clickable words and phrases in model answers
- On-demand contextual explanation pop-ups
- Draggable, minimizable, closable windows
- Short rolling conversation history

## Tech stack
- **Python**
- **FastAPI**
- **Jinja2**
- **Pydantic**
- **Requests**
- HTML / CSS / JavaScript
- **Ollama**

## Architecture
```text
Browser UI -> FastAPI app -> local chat history
                        -> Ollama API for main answer
                        -> Ollama API for popup explanation
```

## Main routes
- `GET /` — main interface
- `POST /ask` — generate an answer for the current prompt
- `GET /explain?term=...` — generate a short explanation for a selected term

## Installation
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Requirements
- [Ollama](https://ollama.com/) installed locally
- a local model available, for example:

```bash
ollama pull gemma3:1b
```

## Run locally
```bash
uvicorn feynmania:app --reload
```

Then open `http://127.0.0.1:8000`

## Project structure
```text
feynmania/
├── feynmania.py
├── templates/
│   └── index.html
├── static/
│   └── script.js
├── assets/              # screenshots for GitHub
├── docs/
├── requirements.txt
└── README.md
```

## What this project demonstrates
- FastAPI-based AI application prototyping
- useful local LLM integration through an HTTP API
- interaction design beyond a standard chat box
- combining backend logic with a custom frontend UX

## Current limitations
- in-memory history only
- single-user local prototype
- no streaming output
- depends on a locally available Ollama model

## Next improvements
- per-session history persistence
- configurable explanation depth
- keyboard shortcuts and selection UX improvements
- optional markdown rendering for answers
