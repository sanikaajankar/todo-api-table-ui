const API_BASE_URL = 'http://localhost:5000/api/tasks';

document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('tasks-table-body');
    const addForm = document.getElementById('add-task-form');
    const titleInput = document.getElementById('task-title');
    const refreshBtn = document.getElementById('refresh-btn');
    const statusBanner = document.getElementById('status-message');

    const showStatus = (message, type = 'success') => {
        statusBanner.textContent = message;
        statusBanner.className = `status-banner ${type}`;
    };

    const renderTable = (tasks) => {
        tableBody.innerHTML = '';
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

        tasks.forEach((task) => {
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
            tableBody.appendChild(row);
        });
    };

    const fetchTasks = async () => {
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) throw new Error(`HTTP error ${response.status}`);
            const data = await response.json();
            const taskList = Array.isArray(data) ? data : (data.tasks || []);
            renderTable(taskList);
        } catch (err) {
            showStatus(`Failed to load tasks from API: ${err.message}`, 'error');
            renderTable([]);
        }
    };

    const deleteTask = async (taskId, rowElement) => {
        try {
            const response = await fetch(`${API_BASE_URL}/${taskId}`, { method: 'DELETE' });
            if (!response.ok) throw new Error(`HTTP error ${response.status}`);
            rowElement.remove();
            showStatus(`Task #${taskId} deleted successfully.`, 'success');
            if (tableBody.children.length === 0) renderTable([]);
        } catch (err) {
            showStatus(`Failed to delete task: ${err.message}`, 'error');
        }
    };

    addForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const title = titleInput.value.trim();
        if (!title) return;
        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, completed: false })
            });
            if (!response.ok) throw new Error(`HTTP error ${response.status}`);
            titleInput.value = '';
            showStatus('Task added successfully.', 'success');
            await fetchTasks();
        } catch (err) {
            showStatus(`Failed to add task: ${err.message}`, 'error');
        }
    });

    refreshBtn.addEventListener('click', fetchTasks);
    fetchTasks();
});
