# FeynmanIA — Project Overview

## Summary
FeynmanIA is a local AI prototype built to make complex answers easier to explore.

Instead of returning a single static response, the application lets the user interact with the generated text itself: words or short phrases can be selected and explained in contextual pop-up windows.

## Product idea
The project combines two complementary flows:
1. ask a broader question in a chat interface,
2. drill into specific terms without losing the main answer.

This creates a lightweight learning-oriented UX inspired by the idea that understanding improves when concepts can be broken down into simpler explanations.

## Technical scope
- FastAPI backend
- local LLM calls through Ollama
- Jinja2-rendered entry page
- JavaScript frontend for chat rendering and pop-up interactions
- rolling chat history in memory

## What it demonstrates
- rapid prototyping of an AI feature with a clear user interaction concept
- orchestration of backend and frontend logic in one small project
- local-first experimentation without third-party cloud APIs

## Suggested positioning on GitHub or CV
"Interactive AI explainer with contextual pop-up definitions, built with FastAPI and a local LLM."
