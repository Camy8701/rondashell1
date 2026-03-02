const http = require("http");
const https = require("https");

const port = Number(process.env.PORT || 2080);
const upstreamHost = "readymag.website";
const projectPath = "/u2482663614/5868081";
const projectQuery = "?ref=minimal.gallery";

function isProjectPagePath(pathname) {
  if (pathname === "/") {
    return true;
  }

  if (/^\/\d+(?:\/)?$/.test(pathname)) {
    return true;
  }

  if (pathname.startsWith(`${projectPath}/`)) {
    return true;
  }

  return false;
}

function mapPath(pathname, search) {
  if (pathname === "/") {
    return `${projectPath}/${projectQuery}`;
  }

  if (/^\/\d+(?:\/)?$/.test(pathname)) {
    return `${projectPath}${pathname}${search}`;
  }

  if (pathname.startsWith(projectPath)) {
    return `${pathname}${search}`;
  }

  return `${pathname}${search}`;
}

function rewriteLocation(location) {
  if (!location) {
    return location;
  }

  if (location.startsWith(`https://${upstreamHost}${projectPath}`)) {
    const nextPath = location.slice(`https://${upstreamHost}${projectPath}`.length) || "/";
    return nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  }

  if (location.startsWith(`https://${upstreamHost}`)) {
    return location.slice(`https://${upstreamHost}`.length) || "/";
  }

  if (location.startsWith(projectPath)) {
    const nextPath = location.slice(projectPath.length) || "/";
    return nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  }

  return location;
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);

  if (requestUrl.pathname === "/") {
    res.writeHead(302, { Location: `${projectPath}/${projectQuery}` });
    res.end();
    return;
  }

  const upstreamPath = mapPath(requestUrl.pathname, requestUrl.search);
  const headers = { ...req.headers, host: upstreamHost };

  if (!isProjectPagePath(requestUrl.pathname)) {
    delete headers.origin;
    delete headers.referer;
  }

  const proxyRequest = https.request(
    {
      hostname: upstreamHost,
      method: req.method,
      path: upstreamPath,
      headers,
    },
    (proxyResponse) => {
      const responseHeaders = { ...proxyResponse.headers };

      if (responseHeaders.location) {
        responseHeaders.location = rewriteLocation(responseHeaders.location);
      }

      res.writeHead(proxyResponse.statusCode || 502, responseHeaders);
      proxyResponse.pipe(res);
    }
  );

  proxyRequest.on("error", () => {
    res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Gateway");
  });

  req.pipe(proxyRequest);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Readymag proxy running at http://127.0.0.1:${port}`);
});
