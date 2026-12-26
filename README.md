# 💭 Inside Your Head

**Type any thought, and nine emotions tell you what they think about it.**

Thinking of quitting your job? Texting your ex? Starting a gym plan? Joy is
thrilled, Fear is already picturing the worst, and Ennui can't be bothered.
Each one answers in its own voice.

Inspired by *Inside Out 2*. This is a fan-made student project and is not
affiliated with Disney or Pixar.

## Meet the emotions

| Emotion | How it talks |
| --- | --- |
| Joy | Excited, warm and over the top |
| Sadness | Soft and melancholic, trailing off |
| Anger | Direct, with one word in CAPS |
| Fear | Stammers and expects disaster |
| Disgust | Sarcastic, with high standards |
| Anxiety | Starts reasonable, then spirals fast |
| Envy | Bitter, always comparing |
| Ennui | Completely flat, possibly in French |
| Embarrassment | Gentle, mumbling and sweet |

## Features

- All nine replies come from a single AI request
- Animated SVG characters, each with its own colour and glow
- Works on phones and laptops
- Falls back to a second Gemini model if the first one fails
- Says what went wrong instead of failing silently
- Keeps the API key on the server, never in the browser

## How it works

```mermaid
flowchart LR
    A[Your thought] --> B[Web page]
    B --> C["/api/chat on Vercel"]
    C --> D[Google Gemini]
    D --> C
    C --> E[Nine replies]
```

The page sends your thought to a small serverless function. That function adds
the secret key, asks Gemini for all nine replies as JSON, and sends them back.

## Built with

- HTML, CSS and plain JavaScript, with no framework
- A Node.js serverless function on Vercel
- Google Gemini API

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.12 or newer. There are no packages to install.

1. Clone the project:
   ```bash
   git clone https://github.com/Raksha4-ux/Inside_your_head.git
   cd Inside_your_head
   ```
2. Create a free key at [Google AI Studio](https://aistudio.google.com/apikey).
3. Copy `.env.example` to a new file named `.env` and paste your key into it.
4. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```

Live Server or double-clicking `index.html` won't work, because neither can run
the `/api/chat` function.

## Deploy on Vercel

1. Import this repository into [Vercel](https://vercel.com).
2. In **Settings → Environment Variables**, add `GEMINI_API_KEY`.
3. Redeploy, because new variables only apply to new deployments.

Optional: set `GEMINI_MODEL` to try a different Gemini model first.

## Project structure

```
index.html       The page
style.css        Styling and animations
characters.js    The nine characters and their artwork
app.js           What happens when you click "Feel it"
api/chat.js      Server function that talks to Gemini
scripts/dev.js   Local development server
```

## If something goes wrong

| Message | What to do |
| --- | --- |
| `GEMINI_API_KEY is not set` | Add the key, then redeploy or restart |
| `GEMINI_API_KEY contains characters...` | Copy the key again with the copy button |
| `Gemini took too long to answer` | Google is probably busy, so wait a minute and retry |

Never commit your API key. `.env` is already ignored by Git.
