# To-Do List API Front-End Table Viewer

A responsive front-end web page built with HTML5, CSS3, and vanilla JavaScript (Fetch API) that consumes a RESTful to-do list API, displays tasks in a structured HTML table, and deletes tasks via button clicks.

## Features
- **REST API Integration**: Uses `fetch()` (`GET`, `POST`, and `DELETE`) against `/api/tasks` and `/api/tasks/<id>`.
- **Dynamic Table Rendering**: Populates `<tbody>` rows safely using DOM manipulation (`document.createElement` and `textContent`).
- **One-Click Deletion**: Sends a `DELETE` request on button click and removes the corresponding table row immediately.

## How to Run Locally
1. Ensure your Flask RESTful To-Do API is running at `http://localhost:5000/api/tasks`.
2. Open `index.html` in any modern web browser.
