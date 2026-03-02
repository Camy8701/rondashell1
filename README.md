# rondashell1

Static recreation of the Readymag project.

## Local

```bash
python3 -m http.server 2080
```

Open:

`http://127.0.0.1:2080/u2482663614/5868081/?ref=minimal.gallery`

## Vercel

`vercel.json` redirects `/` to the original project path and rewrites that project path back to `/index.html`, so the static build works both at the root and at the original Readymag-style URL.
