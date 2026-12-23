# NOVAINTEL source, license, and attribution policy

NOVAINTEL is an intelligence and linking layer. It uses official, openly accessible, or explicitly licensed metadata sources. It does not scrape random websites or republish copyrighted full-text material.

## Required provenance for every imported record

- Source name and source type
- Original source URL and external record ID
- Publication or update date when supplied by the source
- Retrieval timestamp
- License or reuse note when available

## Current connectors

| Record type | Source | What NOVAINTEL stores | Reuse rule |
| --- | --- | --- | --- |
| Research | OpenAlex | Scholarly metadata, DOI, author and institution metadata, access flag, source link | Full text is never copied; source terms and explicit licenses control reuse. |
| Company | GLEIF | Official legal-entity reference metadata and LEI | Follow GLEIF data terms. |
| Regulation | Regulations.gov | Official regulatory metadata and source link | Follow the authoritative government source and its terms. |
| Patent | Official USPTO/EPO service | Official patent metadata and source link | Follow provider terms, rate limits, and fair-use conditions. |

## Safety rules

- A public page is not automatically reusable.
- If a source cannot be verified, NOVAINTEL shows **Source unavailable**.
- Signals are NOVAINTEL analyses that link to permitted source records; they are not copies of external records.
- Full research papers, commercial databases, private-company information, and scraped news content are not imported.
