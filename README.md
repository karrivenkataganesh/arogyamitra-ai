# ArogyaMitra AI (आरोग्यमित्र) 🩺
### Primary Healthcare Triage Assistant & Doctor Prescription Decoder for Rural PHCs

ArogyaMitra AI is an intelligent medical triage assistant and doctor prescription decoder engineered for Primary Healthcare Centers (PHCs), sub-centers, and Community Health Workers (CHWs/ASHAs) across South Asia and APAC. It operates in 13+ regional languages, categorizing symptom urgency using standardized triage colors (Red Emergency, Yellow Priority, Green Standard), and performing vision OCR to translate doctor handwriting and medical abbreviations (`OD`, `BD`, `TDS`, `HS`, `1-0-1`, `PC`, `AC`) into plain Morning–Night patient schedules.

---

## 🛡️ Agentic Threat Modeling & Security Architecture

| Threat Zone | Identified Vector | OWASP / Mitigation Standard | ArogyaMitra Countermeasure Implemented |
|---|---|---|---|
| **1. Input Surfaces** | Malicious or adversarial symptom prompt injection, corrupted base64 images | OWASP LLM02, LLM01 | Strict JSON schema parsing, 20MB payload ceiling, strict image MIME validation, input sanitization |
| **2. Planning & Reasoning** | System prompt bypass attempting to force the AI to make a definitive diagnosis or prescribe controlled substances | OWASP LLM01, LLM07 | Hardened clinical system guardrails with clinical disclaimer bounding, non-diagnostic triage-only directive |
| **3. Tool Execution / API** | SSRF or unauthorized external API key misuse | OWASP A01, A03 | All Gemini interactions executed server-side via Node/Express proxy; zero client exposure of `GEMINI_API_KEY` |
| **4. Memory & State** | Cross-patient health data contamination or session hijacking | OWASP A01, LLM06 | Pure owner-isolated browser-local state for PHC shifts; zero PHI ad-network tracking; clean payload hygiene |
| **5. Inter-System Comm** | API rate limits, model degradation, or transit failure | Resilience Protocol | 4-tier model fallback ladder (`gemini-3.6-flash` → `gemini-3.1-flash-lite` → `gemini-flash-latest` → `gemini-3.7-flash`) with offline rule engine |

---

## 🚀 Google Cloud Run Deployment Guide

Follow these steps to deploy ArogyaMitra AI to Google Cloud Run:

### 1. Prerequisites & GCP API Enablement
```bash
# Log in to Google Cloud
gcloud auth login

# Set your active GCP project
gcloud config set project YOUR_PROJECT_ID

# Enable required Google Cloud APIs
gcloud services enable \
  run.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  cloudbuild.googleapis.com
```

### 2. Secret Manager Configuration
Store your Gemini API key in Google Cloud Secret Manager to prevent hardcoded credentials:

```bash
# Create the secret
gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"

# Populate the secret value with your Gemini API key
echo -n "YOUR_GEMINI_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-

# Grant default Cloud Run compute service account access to read the secret
PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID --format="value(projectNumber)")

gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### 3. Firestore Security Rules
For durable cross-session data storage, configure Firestore with user isolation:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/interactions/{interactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 4. Build and Deploy to Cloud Run
Deploy directly using `gcloud run deploy` with the Secret Manager binding and mandatory campaign verification label:

```bash
# Deploy to Cloud Run
gcloud run deploy arogyamitra-ai \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --update-labels=dev-tutorial=cloud-run-ai-challenge
```

---

## 🧪 Verification & Functional Walkthrough Test Matrix

| Step # | User Journey / Workflow | Trigger / Action | Expected Result |
|---|---|---|---|
| **TC-01** | Red Flag Cardiac Triage | Select "Chest pain radiating to left arm with cold sweat", click Analyze | Triage Card returns **RED (Emergency)** with red glowing card, ambulance alert (108/112), and emergency stabilization guide |
| **TC-02** | Multilingual Translation | Switch language dropdown to Hindi (हिन्दी) or Bengali (বাংলা) | UI and AI diagnosis summaries translate into the selected regional language with native typography |
| **TC-03** | Prescription Vision OCR & Abbreviation Decoder | Choose Built-in Sample #1 ("Acute Bacterial Pharyngitis & High Fever") | Decodes `Amoxicillin 500mg (1-0-1 PC)` and `Paracetamol 650mg (TDS SOS)`, rendering a high-contrast Morning–Noon–Night table |
| **TC-04** | Illegible Prescription Safety Guardrail | Select Sample #4 ("Illegible / Blurry Doctor Note") | Safety guardrail activates: flags prescription as unreadable, provides clinical warning, and advises physical re-consultation |
| **TC-05** | CHW Reference Glossary | Navigate to "Abbreviation Guide", search `BD` or `HS` | Displays instantaneous lookup with latin origin, clinical definition, and practical dosage examples |
| **TC-06** | Local Shift History Log | Click "Save to Shift Log" on any result card, then switch to "History" tab | Record is rendered with timestamp; supports single delete, clear all, and full modal preview |
| **TC-07** | Voice Input / Speech Recognition | Click microphone icon on Symptom Input | Web Speech API initializes with visual pulsing indicator; speech is transcribed into the symptom field |
| **TC-08** | Print Patient Handover Slip | Click "Print Handover Slip" on Triage or Rx card | Triggers browser print dialog formatted for rural clinic thermal or desktop slip printers |
