export default {
  async fetch(request) {
    const url = new URL(request.url);
    const inputUrl = url.searchParams.get("url");

    // Step 1: Validate Facebook URL
    if (
      !inputUrl ||
      (!inputUrl.includes("facebook.com") && !inputUrl.includes("fb.watch"))
    ) {
      return new Response(
        JSON.stringify(
          { status: "error", message: "Missing or invalid Facebook URL" },
          null,
          2
        ),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Note: Some services don't support fb.watch short links
    // This API notes limitation for fb.watch (direct URL recommended). :contentReference[oaicite:2]{index=2}

    const apiUrl = `https://fb.bdbots.xyz/dl?url=${encodeURIComponent(inputUrl)}`; // :contentReference[oaicite:3]{index=3}

    try {
      const r = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "User-Agent": "Mozilla/5.0",
          "Accept": "application/json",
        },
      });

      if (!r.ok) {
        return new Response(
          JSON.stringify(
            { status: "error", message: "API request failed" },
            null,
            2
          ),
          { status: 502, headers: { "Content-Type": "application/json" } }
        );
      }

      const data = await r.json();

      if (data?.status !== "success" || !Array.isArray(data.downloads)) {
        return new Response(
          JSON.stringify(
            {
              status: "error",
              message: data?.message || "Invalid API response",
            },
            null,
            2
          ),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      // Extract HD / SD
      const hd = data.downloads.find((x) => (x.quality || "").toUpperCase() === "HD") || null;
      const sd = data.downloads.find((x) => (x.quality || "").toUpperCase() === "SD") || null;

      return new Response(
        JSON.stringify(
          {
            status: "success",
            title: data.title || null,
            hd: hd ? { url: hd.url, size: hd.size || null } : null,
            sd: sd ? { url: sd.url, size: sd.size || null } : null,
            downloads: data.downloads, // full list as-is
            channel: "hammad",
          },
          null,
          2
        ),
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store",
          },
        }
      );
    } catch (err) {
      return new Response(
        JSON.stringify(
          {
            status: "error",
            message: "Request crashed",
            details: err.message,
            channel: "hammad",
          },
          null,
          2
        ),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
};
