## Agentic IP Analyst

Agentic IP Analyst is a Next.js application that acts as a patent researcher, technical writer, and invention strategist. It fuses prior-art reconnaissance, enforceability diagnostics, brainstorming, and patent-draft generation into one workspace optimised for legal review.

### Core Modules

- **Prior Art Radar** — Searches USPTO/WIPO/Google Patents via the Serper API (if configured), performs landscape synthesis, and surfaces risks, gaps, and competitive angles with LLM reasoning.
- **Draft Surgeon** — Accepts PDF, DOCX, or text, extracts content locally, and runs an enforceability audit covering clarity, §112 compliance, and amendment suggestions.
- **Strategy Lab** — Generates frontier research questions, novel differentiators, embodiment matrices, and diligence checklists to expand defensibility.
- **Draft Forge** — Produces full patent-ready packages: abstract, background, detailed description, multiple claim ladders, defensive publications, diagram prompts, and examiner rebuttal playbooks.

### Environment Variables

Create an `.env.local` file with the following keys:

```bash
OPENAI_API_KEY=sk-...
OPENAI_MODEL=o4-mini            # optional, defaults to o4-mini
SERPER_API_KEY=serper_key_here  # optional, enables live patent search
```

If `SERPER_API_KEY` is omitted, the search interface still works but only delivers LLM-simulated insights. All AI features require a valid OpenAI API key.

### Running Locally

```bash
npm install
npm run dev
```

Then visit [http://localhost:3000](http://localhost:3000).

### Building for Production

```bash
npm run build
npm run start
```

### Deployment

The project is optimised for Vercel. Ensure that `OPENAI_API_KEY` (and optionally `SERPER_API_KEY`) are set as project environment variables before running:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-2cb37c70
```
