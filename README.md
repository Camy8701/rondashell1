# rondashell1

Static recreation of the Readymag project.

## Local

```bash
python3 -m http.server 2080
```

Open:

`http://127.0.0.1:2080/u2482663614/5868081/?ref=minimal.gallery`

## Vercel

`vercel.json` redirects `/` to the original project path.

The repo also includes a real static file at `u2482663614/5868081/index.html`, so Vercel can serve the Readymag-style URL directly without relying on rewrites.
