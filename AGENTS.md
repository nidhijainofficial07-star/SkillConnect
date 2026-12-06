<!-- AGENT-MEMORY:BEGIN -->
- Use TanStack file routes for every screen and React Context for the frontend demo state; this keeps customer/provider actions connected without claiming a production backend.
- Keep business calculations in pure pricing helpers and service discovery in marketplace helpers; this prevents divergent totals and filters.
- Read browser storage only after hydration and keep sample seed creation lazy; SSR must not access browser globals.
- Keep API transport separate from demo state; future integrations must replace mock actions rather than silently mix real and simulated transactions.
<!-- AGENT-MEMORY:END -->
