# Mentora Backend

A backend API for a mentorship platform built with Node.js, Express, and MongoDB. Parents can register their kids, mentors create lessons, and parents book students into those lessons. There's also an AI feature that summarizes any text using Groq.

---

## Setup

```bash
git clone <repo-url>
cd mentora-backend
npm install
cp .env.example .env
```

Fill in your `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/mentora
JWT_SECRET=any_long_random_string
JWT_EXPIRES_IN=7d
GROQ_API_KEY=your_groq_api_key
```

> Get a free Groq API key at [console.groq.com](https://console.groq.com) — no credit card needed.

```bash
npm run dev
```

Server runs at `http://localhost:5000`

---

## How Auth Works

Only parents and mentors can sign up. Students are created by parents — no direct login for them.

After login, you get a JWT token. Send it with every protected request:

```
Authorization: Bearer <your_token>
```

---

## Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/auth/signup` | Register as parent or mentor |
| POST | `/auth/login` | Login, get token |
| GET | `/auth/me` | Get logged in user |

```json
// signup
{ "name": "Sarah", "email": "sarah@mail.com", "password": "pass123", "role": "parent" }

// login
{ "email": "sarah@mail.com", "password": "pass123" }
```

---

### Students *(parent only)*
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/students` | Create a student |
| GET | `/students` | Get my students |

```json
{ "name": "Tommy", "age": 11 }
```

---

### Lessons *(mentor only)*
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/lessons` | Create a lesson |
| GET | `/lessons/:id/sessions` | Get sessions for a lesson |

```json
{ "title": "Intro to Math", "description": "Basic arithmetic" }
```

---

### Bookings *(parent only)*
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/bookings` | Book student into a lesson |

```json
{ "studentId": "<id>", "lessonId": "<id>" }
```

---

### Sessions *(mentor creates, parent joins)*
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/sessions` | Create a session |
| POST | `/sessions/:id/join` | Student joins a session |

```json
// create
{ "lessonId": "<id>", "date": "2026-04-15T10:00:00Z", "topic": "Addition", "summary": "Covered basics" }

// join
{ "studentId": "<id>" }
```

---

### AI Summarization
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/llm/summarize` | Summarize any text |

```json
{ "text": "Your long text here..." }
```

Response:
```json
{
  "summary": "• Point one\n• Point two\n• Point three",
  "model": "llama-3.1-8b-instant"
}
```

**Limits:** min 50 chars, max 10,000 chars, 10 requests/minute per IP.

**Test with curl:**
```bash
curl -X POST http://localhost:5000/llm/summarize \
  -H "Content-Type: application/json" \
  -d '{"text": "Artificial intelligence is transforming industries across the globe. From healthcare to finance, AI tools are enabling faster decisions and automating repetitive tasks. However, this rapid growth raises concerns about job displacement and data privacy."}'
```

---
