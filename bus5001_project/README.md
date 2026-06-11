# BUS5001 ESG Analytics Automation Prototype

This package contains a local web prototype and supporting code for Assessment 3: Robotic Process Automation, AI and Cloud-Enabled ESG Analytics.

## What the app demonstrates

- ESG Sustainability Support Assistant chatbot flow for reporting sustainability incidents.
- LLM-style ESG message triage output in structured JSON.
- Rule-based baseline comparison for message classification.
- Evidence pages for Q3/Q4 experiment logs and deployment architecture.

## How to run

1. Unzip the folder.
2. Open a terminal in the project folder.
3. Run:

```bash
python run_app.py
```

4. Open the displayed local URL, normally:

```text
http://localhost:8000/web/index.html
```

No external API key is required. The app uses deterministic local logic so it can run during marking without paid cloud credentials.

## Main files

- `run_app.py` - starts a local HTTP server.
- `web/index.html` - main browser app.
- `web/static/script.js` - chatbot and triage logic used by the app.
- `src/triage_engine.py` - Python implementation of the same triage logic.
- `docs/dialogflow_cx_design.json` - Dialogflow CX-style design specification.
- `docs/experiment_log.md` - prompt tests, baseline comparisons and NotebookLM evaluation notes.
- `screenshots/` - screenshot evidence for the report appendix.

## Notes for submission

The assessment brief also requires a Microsoft Stream or Echo365 link for the Q1 demonstration video and a GitHub repository link. Replace the placeholders in the report with the final links after uploading the video and repository.
