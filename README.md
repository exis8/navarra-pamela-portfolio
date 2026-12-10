# Pamela Lyka C. Navarra — JSON-Driven Portfolio

**Author:** Pamela Lyka C. Navarra  
**Course:** IT 110 – Final Project  
**Repository:** https://github.com/exis8/navarra-pamela-portfolio  
**Live site:** https://exis8.github.io/navarra-pamela-portfolio/

## Description
A personal portfolio website whose content (profile, about, skills, projects, education, contact and social links) is stored in `data/portfolio.json`. JavaScript loads it with `fetch()`, checks `response.ok`, parses it with `response.json()` and builds every section in the DOM. Adding a project, skill item, social link or education record only requires editing the JSON file.

## Technologies
- HTML5 (semantic: header, nav, main, section, article, footer)
- CSS3 (Flexbox, CSS Grid, media queries, custom properties)
- Vanilla JavaScript (ES modules, fetch, async/await, try/catch)
- JSON
- GitHub Pages

## Features
- Loading spinner while JSON loads; readable error message with a "Try again" button if it fails
- Responsive layout for desktop, tablet and mobile
- Interactive features:
  1. Mobile navigation menu
  2. Dark / light mode toggle (saved in localStorage)
  3. Live project search
  4. Back-to-top button
  5. Active navigation highlighting while scrolling
  6. Copy email to clipboard

## Folder structure
```
index.html
README.md
data/portfolio.json
css/style.css
js/script.js
images/profile.jpg, project1.jpg, project2.jpg, project3.jpg
```

## Adding a new project (data test)
Open `data/portfolio.json`, add an object to the `projects` array:
```json
{
  "title": "New Project",
  "description": "What it does.",
  "image": "images/project1.jpg",
  "imageAlt": "Description of the image",
  "technologies": ["HTML", "CSS"],
  "link": "https://github.com/exis8"
}
```
Save and refresh — the card appears automatically. To add a skill, add an object to an existing category's `items` array:
```json
{ "name": "New Skill", "level": 80 }
```
To add an education record, add an object to the `education` array:
```json
{
  "institution": "School Name",
  "program": "Program Name",
  "years": "2024 – Present",
  "description": "Short description."
}
```
Save and refresh — the new item appears automatically.

## Running locally
`fetch()` does not work from `file://`. Use VS Code "Live Server" or run `python -m http.server` in this folder and open http://localhost:8000.

## Screenshots
Add `screenshots/desktop.png` and `screenshots/mobile.png` captured from the live GitHub Pages site.
