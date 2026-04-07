# Nexus Scholar LMS (Library Management System)

A premium, frontend-only Library Management System built using pure HTML, Vanilla CSS, and Vanilla JavaScript. 
The application utilizes a glassmorphism aesthetic and persists data entirely within the browser's `localStorage` to simulate backend storage.

## Features Included

- **Modern Glassmorphism Design:** A beautiful and fully responsive UI using Vanilla CSS.
- **Role-based Authentication:** 
  - Admin login (fixed: `admin` / `admin123`).
  - User signup and login (data persisted locally).
- **Admin Dashboard:**
  - Add, edit, and delete books. (Note: cannot delete books that are currently borrowed).
  - Search books by title and author.
  - View dashboard statistics (Totals, Available, Borrowed).
  - Track borrowed books and see due dates.
- **User Dashboard:**
  - View all books (with statuses) and search/filter them.
  - Borrow books (limit of 3).
  - Return books.
  - Dynamic deadline tracking (shows 'due soon' and visual cues).
- **Notifications:** Built-in custom toast notifications for actions and deadline warnings.

## How to Run Locally

Because this is a frontend-only application using local storage, there are no node modules or build steps required.

1. **Option 1 (Directly via Browser):**
   Simply locate the folder containing the project files (`index.html`, `style.css`, `script.js`).
   Double-click `index.html` to open it in your default web browser (Chrome, Firefox, Safari, Edge, etc.).

2. **Option 2 (Using a Local Server for strict origin policies, if needed):**
   If you have a local server installed such as VS Code's "Live Server" extension, you can serve the directory and view it locally via `http://127.0.0.1:5500/` or similar.
   Alternatively, run Python's built-in HTTP server in your directory:
   ```bash
   python -m http.server 8000
   ```
   Then navigate to `http://localhost:8000` in your browser.

## Default Credentials
- **Admin Accounts:**
  - Username: `admin`
  - Password: `admin123`

- **User Accounts:** 
  You can register a free account through the signup page.

## Technologies Used
- HTML5
- CSS3 (Variables, Grid, Flexbox, Glassmorphism Backdrop Filter)
- Vanilla JavaScript (ES6+, Local Storage API, DOM Manipulation)
