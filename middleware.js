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

    // Browsers tell us where a visitor comes from. "same-origin" means they
    // clicked something on this website. Anything else is a new visit
    // (typed address, link in a message), so we ask for the code again.
    const from = request.headers.get("sec-fetch-site");
    const isNewVisit = from !== null && from !== "same-origin";

    if (isLive || (codeIsRight && !isNewVisit)) {
        // This header tells Vercel: carry on and show the page
        return new Response(null, { headers: { "x-middleware-next": "1" } });
    }

    // They typed a code just now, but it was wrong
    const codeIsWrong = !isNewVisit && cookies.includes("code=");
    const message = codeIsWrong ? "Wrong code. Please try again." : "";

    return new Response(lockPage.replace("MESSAGE", message), {
        status: 401, // 401 means "not allowed in yet"
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
}

// The page with the code box. It saves the typed code in a cookie
// (a small note in the browser) and opens the page again.
const lockPage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <!-- Tells phones: this page is already dark, do not change its colours -->
    <meta name="color-scheme" content="dark">
    <title>Preview</title>
    <style>
        html { background: black; color-scheme: dark; }
        body { margin: 0; padding: 30vh 20px 0; background: black; color: white; font: 18px sans-serif; text-align: center; }
        input, button { padding: 12px; border: 1px solid violet; border-radius: 8px; font: inherit; }
        input { width: 120px; background: #1c1c1c; color: white; text-align: center; letter-spacing: 6px; }
        button { background: violet; color: black; cursor: pointer; }
        #message { min-height: 28px; color: violet; }
    </style>
</head>
<body>
    <form>
        <p><label for="code">Enter the 4-digit code</label></p>
        <input id="code" inputmode="numeric" pattern="[0-9]{4}" title="4 numbers" maxlength="4" autocomplete="off" required autofocus>
        <button>Open</button>
        <p id="message" role="alert">MESSAGE</p>
    </form>
    <script>
        // Delete the old code, so the visitor starts fresh
        document.cookie = "code=; path=/; max-age=0";

        document.querySelector("form").addEventListener("submit", function (event) {
            event.preventDefault();
            const typed = document.getElementById("code").value;
            document.cookie = "code=" + encodeURIComponent(typed) + "; path=/; samesite=lax";
            location.replace(location.pathname);
        });
    </script>
</body>
</html>`.trim();
