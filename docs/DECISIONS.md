<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Implementation decisions

The supplied design system takes precedence over conflicting defaults in the requested third-party skills (including font sizes, real WhatsApp number, no assistant logos and no payments).

Requested skill source: https://github.com/aiwithrakshi-dev/claude-design-skills . Repository cloned at /home/ubuntu/design-skills and relevant foundation, screen and motion SKILL.md files reviewed locally. Account-wide Skills-page installation has not been performed; local review is not represented as account installation.

Managed infrastructure supplies MySQL-compatible SQL. Data is persisted with Drizzle and additive migrations. Custom email/password authentication uses sj_session; public HTTPS Preview needs Secure SameSite=None for the embedded iframe, while local HTTP uses Lax.

Demo catalogs are fictional. Original generated product photography will be imported as seed fixture imagery; these are not actual merchant photos. Country of origin stays blank and must be supplied by a person.

The landing currently uses an explicitly labelled interactive walkthrough, not the requested narrated film. This is an outstanding acceptance requirement, not a substitute claimed to meet Section 13.
