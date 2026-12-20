MATHVERSE — GITHUB PAGES UPDATE
================================

Replace the existing repository files with these three files:
  index.html
  style.css
  script.js

Do not put them in a nested folder. They must be in the repository's published root,
at the same level as the original files.

WHAT CHANGED
------------
- New responsive MATHVERSE landing page and redesigned game cards.
- Multiplication Playground:
  * Explore any whole-number table, not just 1–12.
  * Set your own start, end and count-by values.
  * Large results are calculated with JavaScript BigInt.
  * Multiplication calculator for arbitrarily large non-negative whole numbers.
  * Custom practice table, multiplier range and question count.
  * Child-friendly encouragement, progress and score rewards.
- Number Hunter:
  * Dark mystery scene with a pointer/touch-following flashlight.
  * Focused and wide beam settings plus a reveal-clue mode.
  * Higher/lower and warmer/colder feedback.
- Guest/player name and local leaderboard are retained in browser localStorage.

PUBLISH TO GITHUB PAGES
-----------------------
1. Download and extract this ZIP.
2. Open your local MATHVERSE repository folder.
3. Replace its index.html, style.css and script.js with the files in this ZIP.
4. Commit and push the changes to the branch/folder configured for GitHub Pages.
5. Wait for the GitHub Pages deployment to finish.
6. Open https://ramana21-tech.github.io/MATHVERSE/ and hard-refresh (Ctrl+Shift+R).

NOTE
----
The files are prepared as replacements; this does not push commits to your GitHub account.
Multiplication inputs are non-negative whole numbers. Table output is paginated and has
a safety guard for an excessively large number of displayed rows; the number being
multiplied itself is not limited to 1–12 or JavaScript's ordinary safe-integer range.
Google Fonts are optional; local fallback fonts are included.
