# 07 – Frontend Spec (Next.js)
(Prebuilt UI templates/components allowed – disclose in `12_DISCLOSURES.md`.)

## Screens
1. **Fleet Overview**: KPI cards (fleet health avg, active alerts, vehicles at risk, msgs/sec, e2e latency), live map with colour-coded markers, sortable vehicle table.
2. **Vehicle Detail**: health gauge, subsystem radar/bars, live charts (coolant, battery, vibration, tyre PSI), RUL chips, alert timeline, recommendations.
3. **Alerts Center**: real-time feed, filters, acknowledge.
4. **Maintenance Queue**: ranked list with urgency & downtime estimate.
5. **Pipeline Insight** (judge-friendly): raw vs transformed event viewer, topic throughput, latency – proves real-time + Condense value.
6. **Simulator Control** (badge "SIMULATED"): inject faults, time-speed, reset.

## UX rules
- Persistent "SIMULATED DATA" banner.
- Dark/light, responsive, toast on new CRITICAL alert, smooth live updates via WebSocket with reconnect.
- Loading/empty/error states.

## Structure
`app/(dashboard)/…`, `components/`, `lib/ws.ts`, `lib/api.ts`, `types/`.
