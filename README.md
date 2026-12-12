# Untrack Links

Strip common tracking parameters from a batch of URLs before sharing. Everything runs in the current tab. The app never contacts the pasted addresses.

## Use it

1. Paste one complete HTTP(S) URL per line, or select **Load example**.
2. Choose **Review links**. The report lists each recognized key removed, protected URL, invalid line or omitted duplicate.
3. Copy the output or download **clean-links.txt**.

## How it works

The tracker allowlist is in `model.mjs`. Only recognized parameter names are matched, case-insensitively. The original case, percent encoding, order of other query fields, paths and fragments are not reserialized. Exact duplicates after cleaning are removed. Ambiguous semicolon-delimited queries and URLs with common signature, expiry, or token parameters are left untouched. URLs with credentials and non-HTTP(S) URLs are skipped. The app does not open or validate a destination, remove all tracking, or detect all signatures. If you know a link is signed or private, do not clean or share it.

No accounts, analytics, dependencies, background requests, or persistent browser storage. At most 2,000 nonblank lines or 500,000 characters per review.

## Run locally

```sh
python3 -m http.server 8000
# Open http://localhost:8000
node --test tests/*.test.mjs
```

All runtime files are static and use relative paths. Host this directory as-is, including on GitHub Pages.

## Contribute

A good first contribution is a documented tracking parameter with a synthetic test. Do not submit customer links, secrets, or signed URLs.

MIT license.
