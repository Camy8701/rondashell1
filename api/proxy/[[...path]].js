module.exports = async function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const pathParam = req.query.path;
  const segments = Array.isArray(pathParam)
    ? pathParam
    : typeof pathParam === "string" && pathParam.length > 0
      ? [pathParam]
      : [];

  const upstreamPath = `/${segments.join("/")}`;
  const upstreamUrl = new URL(
    `${upstreamPath === "/" ? "" : upstreamPath}${url.search}`,
    "https://readymag.website"
  );

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      headers: {
        "accept": req.headers.accept || "*/*",
        "accept-language": req.headers["accept-language"] || "",
        "cache-control": req.headers["cache-control"] || "",
        "user-agent": req.headers["user-agent"] || "Vercel Proxy",
      },
      method: "GET",
      redirect: "manual",
    });

    res.statusCode = upstreamResponse.status;

    upstreamResponse.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();

      if (
        lowerKey === "content-encoding" ||
        lowerKey === "content-length" ||
        lowerKey === "transfer-encoding"
      ) {
        return;
      }

      if (lowerKey === "location") {
        const rewritten = value.replace(
          "https://readymag.website",
          ""
        );
        res.setHeader(key, rewritten || "/");
        return;
      }

      res.setHeader(key, value);
    });

    const body = Buffer.from(await upstreamResponse.arrayBuffer());
    res.end(body);
  } catch (error) {
    res.statusCode = 502;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Bad Gateway");
  }
};
