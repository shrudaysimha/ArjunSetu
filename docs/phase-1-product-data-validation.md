# Phase 1: Product & Data Validation (Member 4)

## Overview
This folder contains the curated project research dataset and measurable theme checklist for **Arjun Setu**, prepared by **Member 4 (Product, Data and Quality)** for handover to **Member 3 (AI and Data Pipeline)**.

## Files Created
1. `data/validation/theme-checklist.json` — Defines 8 measurable features used to evaluate projects.
2. `data/validation/projects-dataset.json` — Contains **12 genuine open-source GitHub projects** with verified URLs, problem statements, solutions, tech stacks, features, licenses, and manual checklist verifications.

## Verification Rules Followed
Every checklist item for each project is strictly labeled as one of:
* **`Present`** — Explicitly documented in the repository README/summary, with supporting source text recorded.
* **`Missing`** — Explicitly absent or unsupported (e.g., a client-side `localStorage` app with no backend database), backed by supporting evidence.
* **`Not stated`** — Not mentioned in the inspected README/summary. **Never** treated as `Missing`.

## Next Step: Handover to Member 3
Once Member 3 runs their AI labelling pipeline on these 12 repositories:
1. Member 3 populates `ai_label` for each checklist item.
2. Member 4 manually compares `ai_label` against `status` and `supporting_source_text`, then sets `ai_label_verified: true`.
