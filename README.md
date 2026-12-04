# CareerOS — An AI-Powered Career Operating System

Transform student career confusion into career clarity by connecting 8 reactive modules on top of a unified Student Graph (`CareerOSContext`) persisted in `localStorage`.

## Modules
1. **Discover** — 4-question Career Clarity Diagnostic + Role Explorer
2. **Roadmap** — Dynamic 4-stage visual execution timeline (`Foundations → Core Skills → Real-World Builds → Selection Ready`)
3. **Learn & Upskill** — Live Skill Gap Matrix + micro-learning cards that auto-sync Roadmap, Resume, and Internship fit
4. **Build & Showcase** — Smart Project Incubator + Ship New Project modal
5. **Opportunities** — Ranked hackathons, open-source programs, and fellowships with 1-click Roadmap deadline injection
6. **Professional Identity** — Auto-syncing ATS Recruiter Resume View, Public Developer Portfolio View, and PDF Export
7. **Internships & Jobs** — Real-time Selection Probability % + Selection Blueprint modal with 7-day prep checklists
8. **AI Career Agent** — Collapsible copilot drawer wired to `@google/genai` (`VITE_GEMINI_API_KEY`) with a context-aware local fallback engine

## Run Locally
```bash
npm install
npm run dev
```
