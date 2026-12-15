const API_BASE_URL = (window.APP_CONFIG && window.APP_CONFIG.API_BASE_URL) || 'http://localhost:5000/api/tasks';

const showStatus = (message, type = 'success') => {
    const banner = document.getElementById('status-message');
    if (!banner) return;
    banner.textContent = message;
    banner.classList.remove('hidden');
    banner.className = `status-banner ${type}`;
};

const createTaskRow = (task) => {
    const row = document.createElement('tr');
    row.dataset.taskId = task.id;

    const idCell = document.createElement('td');
    idCell.textContent = task.id;

    const titleCell = document.createElement('td');
    titleCell.textContent = task.title;

    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge ${task.completed ? 'badge-done' : 'badge-pending'}`;
    badge.textContent = task.completed ? 'Completed' : 'Pending';
    statusCell.appendChild(badge);

    const actionCell = document.createElement('td');
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id, row));
    actionCell.appendChild(deleteBtn);

    row.append(idCell, titleCell, statusCell, actionCell);
    return row;
};

const renderTable = (tasks) => {
    const tableBody = document.getElementById('tasks-table-body');
    tableBody.replaceChildren();
    if (!tasks || tasks.length === 0) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = 4;
        emptyCell.className = 'empty-row';
        emptyCell.textContent = 'No tasks available.';
        emptyRow.appendChild(emptyCell);
        tableBody.appendChild(emptyRow);
        return;
    }
    tasks.forEach((task) => tableBody.appendChild(createTaskRow(task)));
};

const fetchTasks = async () => {
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        const data = await response.json();
        renderTable(Array.isArray(data) ? data : (data.tasks || []));
    } catch (err) {
        showStatus(`Failed to load tasks: ${err.message}`, 'error');
        renderTable([]);
    }
};

const deleteTask = async (taskId, rowElement) => {
    try {
        const response = await fetch(`${API_BASE_URL}/${taskId}`, { method: 'DELETE' });
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        rowElement.remove();
        showStatus(`Task #${taskId} deleted.`, 'success');
        const tableBody = document.getElementById('tasks-table-body');
        if (tableBody.children.length === 0) renderTable([]);
    } catch (err) {
        showStatus(`Failed to delete task: ${err.message}`, 'error');
    }
};

const handleAddTask = async (event) => {
    event.preventDefault();
    const titleInput = document.getElementById('task-title');
    const title = titleInput.value.trim();
    if (!title) return;
    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, completed: false })
        });
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        const data = await response.json();
        const created = data.task || data;
        const tableBody = document.getElementById('tasks-table-body');
        if (tableBody.querySelector('.empty-row')) tableBody.replaceChildren();
        if (created && created.id !== undefined) {
            tableBody.appendChild(createTaskRow(created));
        } else {
            await fetchTasks();
        }
        titleInput.value = '';
        showStatus('Task added successfully.', 'success');
    } catch (err) {
        showStatus(`Failed to add task: ${err.message}`, 'error');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('add-task-form').addEventListener('submit', handleAddTask);
    document.getElementById('refresh-btn').addEventListener('click', fetchTasks);
    fetchTasks();
});
