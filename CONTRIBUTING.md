# Contributing to CAMPORA

Work on the current `stage-N` branch. Keep commits focused and exclude local data, credentials and uploads. Serve the frontend from the web root.

```sh
python3 -m http.server 3000 --directory frontend
```

Open `http://localhost:3000/design/`. The root entry is a temporary link to the library during Stage 1.

## Component conventions

- Use semantic HTML, the shared SVG module and CSS custom properties. Keep messages in the English dictionary. Use the Telugu dictionary for future overrides.
- Document exported functions with JSDoc. A page's `mount(ctx)` returns a cleanup function. Scope listeners and animations to the owning page or dialog.
- Interpolate plain text and quoted attribute values through the escaping template helper. Validate URLs separately. Keep interactive examples isolated from account data.
- Give controls accessible names, keyboard actions and visible focus. Test under both colour schemes, increased contrast and reduced motion. Compare narrow and wide layouts and review the console.
- Format HTML, CSS and JS with Prettier. Run ESLint with its recommended rules and browser globals. Neither tool is required to run the site.

Inter and Manrope are self-hosted Latin variable subsets of the Google Fonts families supplied by Fontsource. Preserve their licences. The QR sample encodes the text “CAMPORA design system” and grants no access.
