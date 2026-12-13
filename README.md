# Crystalline — Human × Snowflake

[Explore the site](https://siona01.github.io/)

Click through the six snowflake forms, then scroll down. Select an image to explore a chapter. Choosing the final answer returns you to the gallery and marks that chapter COMPLETE. Scroll, swipe, or use the arrow keys to move between chapters. Once all six are complete, select the invitation below the gallery to generate your personal snowflake.

Progress is stored in this browser on this domain. Answers stay on the device.

## Source

This GitHub Pages edition follows the published Human × Snowflake Site, version 33. It preserves completed answers across refreshes and recognizes valid answers from the earlier GitHub Pages edition.

- `src/components/` contains the React components for the home page, gallery, and result.
- `src/quiz.js` handles the chapter interactions. `src/progress.js` validates answers and calculates the result.
- `branches/` contains the six interactive chapters. The fifth chapter is built from `src/technology.html`.
- `global.css` is the original compiled stylesheet. The original layout and global style sources are included for reference.
- `assets/` includes the browser bundles, styles, locally hosted Inter and Montserrat fonts, and license files.

## Build

With Node.js 22 or later, run `npm ci` followed by `npm run build`. GitHub Pages serves the static files at the root of the main branch.
