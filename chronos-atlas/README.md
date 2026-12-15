# CHRONOS ATLAS

Static scientific-history and scholarly-discovery explorer.

- Curated starter records of scientists and landmark discoveries, with approximate dates and summaries.
- Search, discipline and era filters; scientist/discovery cards; chronology and detail panels.
- Live scholarly metadata lookup via OpenAlex Works API, refreshed every five minutes while the research view is open.
- 500 ms UI heartbeat only. External scientific databases are not polled 50 times per second.
- Sources: OpenAlex, Crossref, PubMed/NCBI, arXiv and Nobel Prize.

This is a curated starter archive, not a complete catalogue of all scientists/discoveries across five millennia. Dates and attributions can be disputed. Publications are not automatically confirmed discoveries. API availability, CORS and rate limits apply.

Static entry point: index.html.

Explore rendering fix: initialise the shared DOM selector helper before archive rendering. Vercel project root is configured for `chronos-atlas`.
