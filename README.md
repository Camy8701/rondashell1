# rondashell1

Exact proxy for the Readymag project.

## Local

```bash
node server.js
```

Open:

`http://127.0.0.1:2080/u2482663614/5868081/?ref=minimal.gallery`

## Vercel

`vercel.json` redirects `/` to the original project path and rewrites all requests to `readymag.website`, so the deployed version uses the live upstream site instead of serving a broken local `index.html`.
