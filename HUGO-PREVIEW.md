# Tamil Kadavul Murugan | Hugo preview

Build with Hugo 0.170.0: hugo --gc --minify. For local review: hugo server. Netlify uses netlify.toml.

Hugo renders Tamil, English, and Hindi pages and publishes RSS for the home and section pages. The first preview migrates public devotional content from the local legacy source snapshots using tools/import-legacy.cjs. The News feed is intentionally empty until verified news is published. Edit or add published Markdown posts under content/news for each language.

This preview is not ready for a production switch: review remaining legacy routes and policies, supply the approved logo asset (current Vel is a placeholder), and replace the old browser-only authoring, member and shop workflows with authenticated services before making them public. RSS collection into draft review and Netlify Database are not enabled. Do not copy private drafts, demo authentication, or API credentials into the public output.
