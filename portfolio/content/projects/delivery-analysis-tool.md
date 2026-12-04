---
title: Last-Mile Delivery Analysis
category: Operations
tag: Web tool
status: Live
featured: true
date: 2026-12-05
tools: [Python, Pandas, Pyodide, Chart.js, Web Crypto]
githubUrl:
liveUrl:
toolType: Embedded App
toolFileUrl: /tools/delivery-analysis-tool.html
summary: Turns a delivery status list export into an interactive KPI dashboard, Excel report, email draft and slide deck, entirely in the browser.
---

## Problem
Weekly and monthly delivery reviews meant pulling status list exports into spreadsheets by hand, rebuilding the same KPIs each time, and sending large files around for review.

## Solution
A browser tool that runs a Python (pandas) engine through Pyodide. It reads one or more status list exports, calculates delivery rate, on-time, first-attempt, preparation and driver KPIs, diagnoses delayed trips, and builds a filterable dashboard plus Excel, email and deck outputs. Results can be shared as a password-protected link that is encrypted in the browser and auto-deletes after a chosen period.

## Impact
Replaces a manual reporting cycle with a single repeatable run, and gives reviewers one link with the dashboard and every supporting file.
