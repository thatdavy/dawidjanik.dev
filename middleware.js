// PREVIEW LOCK
// Vercel runs this file before it sends any page.
// On the preview link it asks for a code. On dawidjanik.dev it does nothing.
//
// The code is NOT written here, because this repo is public.
// It lives in Vercel: Settings > Environment Variables > PREVIEW_CODE

export default function middleware(request) {
    const website = new URL(request.url).hostname;
    const cookies = request.headers.get("cookie") || "";
    const code = process.env.PREVIEW_CODE;

    // Is this the real website? Or did the visitor type the right code?
    const isLive = website === "dawidjanik.dev";
    const codeIsRight = code && cookies.split("; ").includes("code=" + code);

    if (isLive || codeIsRight) {
        // This header tells Vercel: carry on and show the page
        return new Response(null, { headers: { "x-middleware-next": "1" } });
    }

    return new Response(lockPage, {
        status: 401, // 401 means "not allowed in yet"
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
}

// The page with the code box. It saves the typed code in a cookie
// (a small note in the browser) and loads the page again.
const lockPage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Preview</title>
    <style>
        body { margin: 0; padding: 30vh 20px 0; background: black; color: white; font: 18px sans-serif; text-align: center; }
        input, button { padding: 12px; border: 0; border-radius: 8px; font: inherit; }
        input { width: 120px; text-align: center; letter-spacing: 6px; }
        button { background: violet; cursor: pointer; }
    </style>
</head>
<body>
    <form>
        <p><label for="code">Enter the 4-digit code</label></p>
        <input id="code" inputmode="numeric" maxlength="4" autocomplete="off" required autofocus>
        <button>Open</button>
    </form>
    <script>
        document.querySelector("form").addEventListener("submit", function (event) {
            event.preventDefault();
            const typed = document.getElementById("code").value;
            document.cookie = "code=" + encodeURIComponent(typed) + "; path=/; max-age=604800; samesite=lax";
            location.reload();
        });
    </script>
</body>
</html>`.trim();
