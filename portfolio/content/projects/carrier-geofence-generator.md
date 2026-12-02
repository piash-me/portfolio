---
title: Carrier Geofence Generator
category: Operations
tag: Web tool
status: Live
featured: true
date: 2026-12-01
tools: [JavaScript, Leaflet, Isochrone APIs, KML]
githubUrl:
liveUrl:
toolType: Embedded App
toolFileUrl: /tools/geofence-generator.html
summary: Generates store-zone geofences for carrier allocation from drive-time or distance, and exports them as KML.
---

## Problem
Assigning delivery orders to the right carrier depends on accurate zones around each store. Drawing and updating those zones by hand is slow and hard to keep consistent across many stores.

## Solution
A web tool that takes store locations (typed in or uploaded from CSV or Excel), builds zones from isochrone or distance providers, lets you preview and validate each fence on a map, and exports KML ready for carrier allocation. Users paste their own provider key, so nothing is stored on the server.

## Impact
Replaces manual zone drawing with a repeatable process that can be re-run whenever stores or carrier coverage change.
