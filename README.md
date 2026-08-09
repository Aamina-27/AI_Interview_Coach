# AI Interview Coach

A voice-first AI technical interview simulator built to deliver realistic software engineering interviews from start to finish. The platform generates targeted role-specific questions, speaks questions aloud via Text-to-Speech (TTS), records and transcribes spoken answers using Speech-to-Text (STT), evaluates technical depth and clarity using structured LLMs, and adaptively decides whether to ask probing follow-up questions.

---

## Overview

Traditional technical interview preparation relies on static reading or text chatbots. **AI Interview Coach** bridges the gap by simulating the real-time spoken pressure of a live technical interview. 

Candidates configure an interview role, seniority level, and focus topics. An AI interviewer speaks technical questions aloud, waits for candidate spoken answers via microphone auto-activation, evaluates the response against evidence-based criteria, provides spoken feedback, and delivers an analytics scorecard at the end of the session.

---

## Key Features

- **Voice-First Interactive Loop**: Conversational flow powered by TTS question reading, automatic countdown mic activation, and STT answer transcription.
- **Role & Seniority Customization**: Preset roles for Java Backend, Python Developer, Full Stack, Data Analyst, Data Scientist, ML Engineer, and Software Engineer across Beginner, Intermediate, and Advanced levels.
- **Adaptive Questioning & Probing**: LLM logic decides whether to ask targeted follow-up questions when an answer is incomplete or missing implementation details.
- **Structured Evidence-Based Scoring**: Answers are scored objectively across:
  - **Clarity & Delivery** (1–3)
  - **Technical Depth** (1–3)
  - **Relevance to Prompt** (1–3)
  - **Overall Score** (1–10)
- **Spoken AI Feedback**: Hear the AI interviewer speak constructive feedback aloud after every answer.
- **Sliding Window Conversation Memory**: Maintains recent interview context without overwhelming token limits.
- **Performance Analytics Dashboard**: Final report with overall scorecards (0–100), strength/weakness breakdowns, questions struggled with, and topic review recommendations.
- **Session History & Transcript Archive**: File-backed database persisting past interview transcripts and score reports.

---

## Architecture & System Design

```
+-------------------------------------------------------------------------+
|                            CANDIDATE USER                               |
+-------------------------------------------------------------------------+
                                    |
                                    v (Mic Recording & Speech Playback)
+-------------------------------------------------------------------------+
|                             REACT FRONTEND                              |
|  - InterviewRoom UI              - MediaRecorder API & Audio Context   |
|  - Interviewer Avatar & Waveform - InterviewContext State Store        |
+-------------------------------------------------------------------------+
                                    |
                                    v (REST JSON / Base64 Audio APIs)
+-------------------------------------------------------------------------+
|                            EXPRESS BACKEND                              |
|  - Route Handlers (/api/interview/*)                                    |
+-------------------------------------------------------------------------+
                                    |
      +-----------------------------+-----------------------------+
      |                             |                             |
      v                             v                             v
+------------------+       +------------------+        +------------------+
|   STT SERVICE    |       |   LLM SERVICE    |        |   TTS SERVICE    |
| (Gemini Audio)   |       | (Gemini 3.6 LLM) |        | (Gemini TTS)     |
+------------------+       +------------------+        +------------------+
                                    |
                                    v
                       +---------------------------+
                       |    INTERVIEW DATABASE     |
                       | (File-backed JSON Store)  |
                       +---------------------------+
```

### Voice Pipeline Flow

```
Candidate Spoken Answer 
       │
       ▼
Browser MediaRecorder API
       │
       ▼
Base64 Audio Payload
       │
       ▼
Express /api/interview/transcribe ──► Gemini STT Engine
                                             │
                                             ▼
                                     Text Transcript
                                             │
                                             ▼
                                    Gemini Evaluation LLM
                                             │
                                             ▼
                                     Structured JSON
                                   (Scores & Feedback)
                                             │
                                             ▼
                                   Gemini TTS Engine
                                             │
                                             ▼
                                   Spoken Audio Output
```

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Web Audio / MediaRecorder APIs.
- **Backend**: Node.js, Express, TypeScript, File-Backed Storage Engine.
- **AI & Speech Layer**: `@google/genai` SDK (`gemini-3.6-flash` for LLM reasoning & STT, `gemini-3.1-flash-tts-preview` for TTS).

---

## Installation & Running Locally

### Prerequisites

- Node.js 20+ installed
- `GEMINI_API_KEY` set in your environment or `.env` file

### Setup Steps

1. Clone repository:
   ```bash
   git clone https://github.com/your-username/ai-interview-coach.git
   cd ai-interview-coach
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   PORT=3000
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

5. Open browser at `http://localhost:3000`.

---

## API Documentation

| Endpoint | Method | Description |
|---|---|---|
| `/api/interview/start` | `POST` | Initializes session, generates Question #1 & initial TTS audio. |
| `/api/interview/transcribe` | `POST` | Receives candidate audio base64 blob and returns STT text transcript. |
| `/api/interview/evaluate` | `POST` | Evaluates answer with structured JSON scores, strengths, and feedback TTS. |
| `/api/interview/next` | `POST` | Fetches next question or follow-up question based on LLM `next_action`. |
| `/api/interview/end` | `POST` | Ends interview and computes final analytics report. |
| `/api/interview/history` | `GET` | Fetches list of all past interview sessions. |
| `/api/interview/:id` | `GET` | Fetches details and question transcript for a specific interview ID. |

---

## Implemented vs. Future Improvements

### Currently Implemented
- [x] Complete voice interaction pipeline (STT, TTS, LLM evaluation)
- [x] Adaptive question generation & follow-up probing
- [x] Structured JSON evaluation with evidence-based scoring
- [x] Audio waveform visualizer & avatar state indicator
- [x] Role setup wizard & custom focus area tags
- [x] Post-interview performance summary & radar metrics
- [x] Historical session archive & transcript viewer
- [x] Configurable TTS voice & microphone auto-start timer

### Future Improvements
- [ ] Long-term multi-session candidate growth tracking
- [ ] RAG-based codebase verification for custom enterprise documentation
- [ ] System design interactive architecture canvas
- [ ] Video emotion & eye contact analysis via WebRTC
- [ ] Live streaming audio via WebSockets / Live API
