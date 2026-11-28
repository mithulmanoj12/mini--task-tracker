# Mini Task Tracker

A clean, modern, and responsive single-page task tracking application built entirely with **HTML5, CSS3, and Vanilla JavaScript**.

![Mini Task Tracker](screenshots/task-tracker.png)

---

## 📌 Project Overview

This project was built as an internship assignment demonstrating core web development capabilities without relying on external libraries or frameworks (no React, Bootstrap, Tailwind, or jQuery).

### ✨ Features
- **Task Management**: Add tasks with title and due date validation (prevents empty or whitespace-only titles).
- **Completion Tracking**: Toggle completion with real-time strikethrough styling and muted visual state.
- **Task Deletion**: Easily remove tasks individually.
- **Dynamic Filtering**: Filter tasks by **All**, **Pending**, and **Done** states on the fly.
- **Live Search**: Case-insensitive real-time search by task title that works seamlessly alongside active status filters.
- **Real-Time Metrics**: Live dashboard counters displaying Total, Pending, and Completed task counts.
- **Data Persistence**: Uses browser `localStorage` (`miniTaskTrackerTasks`) to preserve tasks across sessions and page reloads, with robust recovery against corrupted data.
- **Responsive Layout**: Designed mobile-first, ensuring an optimal layout on mobile, tablet, and desktop viewports.

---

## 📁 Project Structure

```
Mini-Task-Tracker/
│
├── index.html                # Semantic HTML5 single-page structure
├── style.css                 # Pure CSS3 styling (no frameworks)
├── script.js                 # Vanilla JavaScript application logic
│
├── screenshots/
│   ├── task-tracker.png      # Application overview with active & completed tasks
│   └── done-filter.png       # Application view with Done filter selected
│
├── prompt-history.txt        # Full chronological AI prompt history
├── development-note.txt      # 6-line technical development summary
└── README.md                 # Project documentation
```

---

## 🚀 Getting Started

No build step or dependencies required!

1. Clone or download the repository:
   ```bash
   git clone https://github.com/mithulmanoj12/mini--task-tracker.git
   ```
2. Navigate to the project directory:
   ```bash
   cd mini--task-tracker
   ```
3. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari).

---

## 🛠️ Tech Stack
- **HTML5**: Semantic tags (`<main>`, `<header>`, `<section>`, `<form>`, `<label>`, `<input>`)
- **CSS3**: CSS Custom Properties (Variables), Flexbox, CSS Grid, Media Queries
- **JavaScript**: ES6+ (DOM Manipulation, Event Delegation, `localStorage`, `JSON.stringify()`, `JSON.parse()`)
