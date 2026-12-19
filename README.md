# Power Browser 24

A mobile-friendly browser-style web dashboard built with Next.js and deployable to Vercel.

## Deploy to Vercel

1. Create a GitHub repository.
2. Upload all files from this project to the repository root.
3. In Vercel, choose **Add New → Project** and import the repository.
4. Framework: Next.js. Build command: `npm run build`. Output settings can stay at defaults.
5. Deploy. No environment variables are required.

## Important technical limitations

This is a browser-style web app, not a standalone Chromium/Firefox browser engine.

- Websites are displayed in an iframe only when their security policy permits embedding. Many websites deliberately block this using `X-Frame-Options` or Content Security Policy. Use **Open externally** for those sites.
- A normal website hosted on Vercel cannot install or execute Chrome Web Store extensions or arbitrary extension ZIP packages. The extension panel can select a ZIP and keep bookmarklet notes, but it does not install/run extensions.
- Android may suspend or stop background tabs and web pages to save battery. A Vercel web app cannot force Android/Chrome to keep a page running for 24 hours.
- This app does not proxy, bypass website restrictions, or store passwords.

For real extension support and persistent browser execution, a native Android app with an embedded browser engine or a separately managed remote browser is required.
