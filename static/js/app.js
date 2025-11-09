// Mode switching
function switchMode(mode) {
    const endpointMode = document.getElementById('endpoint-mode');
    const mockMode = document.getElementById('mock-mode');
    const modeBtns = document.querySelectorAll('.mode-btn');

    modeBtns.forEach(btn => btn.classList.remove('active'));

    if (mode === 'endpoint') {
        endpointMode.style.display = 'block';
        mockMode.style.display = 'none';
        modeBtns[0].classList.add('active');
    } else {
        endpointMode.style.display = 'none';
        mockMode.style.display = 'block';
        modeBtns[1].classList.add('active');
        refreshMockFiles();
    }
}

// Tab switching
function switchTab(tab) {
    const bodyTab = document.getElementById('body-tab');
    const headersTab = document.getElementById('headers-tab');
    const tabBtns = document.querySelectorAll('.tab-btn');

    tabBtns.forEach(btn => btn.classList.remove('active'));

    if (tab === 'body') {
        bodyTab.classList.add('active');
        headersTab.classList.remove('active');
        tabBtns[0].classList.add('active');
    } else {
        bodyTab.classList.remove('active');
        headersTab.classList.add('active');
        tabBtns[1].classList.add('active');
    }
}

// Update body field visibility based on method
document.getElementById('method')?.addEventListener('change', function() {
    const bodyGroup = document.getElementById('body-group');
    const method = this.value;

    if (method === 'GET' || method === 'DELETE') {
        bodyGroup.style.display = 'none';
    } else {
        bodyGroup.style.display = 'block';
    }
});

// Send API request
async function sendRequest() {
    const method = document.getElementById('method').value;
    const url = document.getElementById('url').value;
    const headersText = document.getElementById('headers').value;
    const bodyText = document.getElementById('body').value;

    // Validate inputs
    if (!url) {
        alert('Please enter a URL');
        return;
    }

    let headers = {};
    let body = {};

    // Parse headers
    try {
        headers = headersText ? JSON.parse(headersText) : {};
    } catch (e) {
        alert('Invalid JSON in headers');
        return;
    }

    // Parse body (only for POST and PUT)
    if (method === 'POST' || method === 'PUT') {
        try {
            body = bodyText ? JSON.parse(bodyText) : {};
        } catch (e) {
            alert('Invalid JSON in request body');
            return;
        }
    }

    // Show loading state
    showLoading();

    try {
        const response = await fetch('/api/test', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                method: method,
                url: url,
                headers: headers,
                body: body
            })
        });

        const data = await response.json();

        if (response.ok) {
            displayResponse(data);
        } else {
            displayError(data.error || 'Request failed');
        }
    } catch (error) {
        displayError('Network error: ' + error.message);
    }
}

// Send mock request
async function sendMockRequest() {
    const mockFile = document.getElementById('mock-file').value;
    const method = document.getElementById('mock-method').value;

    if (!mockFile) {
        alert('Please select a mock file');
        return;
    }

    showLoading();

    try {
        const response = await fetch('/api/mock', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                mock_file: mockFile,
                method: method
            })
        });

        const data = await response.json();

        if (response.ok) {
            displayResponse(data);
        } else {
            displayError(data.error || 'Request failed');
        }
    } catch (error) {
        displayError('Network error: ' + error.message);
    }
}

// Display response
function displayResponse(data) {
    const placeholder = document.querySelector('.placeholder');
    const responseContent = document.getElementById('response-content');
    const statusCode = document.getElementById('status-code');
    const responseTime = document.getElementById('response-time');
    const responseBody = document.getElementById('response-body');
    const responseHeaders = document.getElementById('response-headers');
    const logFile = document.getElementById('log-file');

    // Hide placeholder and show response
    if (placeholder) placeholder.style.display = 'none';
    responseContent.style.display = 'block';

    // Set status code with color
    statusCode.textContent = data.status_code;
    statusCode.className = 'status-badge';

    if (data.status_code >= 200 && data.status_code < 300) {
        statusCode.classList.add('success');
    } else if (data.status_code >= 300 && data.status_code < 400) {
        statusCode.classList.add('redirect');
    } else {
        statusCode.classList.add('error');
    }

    // Set response time
    responseTime.textContent = data.response_time + ' ms';

    // Set response body
    if (typeof data.body === 'object') {
        responseBody.textContent = JSON.stringify(data.body, null, 2);
    } else {
        responseBody.textContent = data.body;
    }

    // Set response headers
    responseHeaders.textContent = JSON.stringify(data.headers, null, 2);

    // Set log file
    if (data.log_file) {
        logFile.textContent = data.log_file;
    }

    // Refresh logs
    loadRecentLogs();
}

// Display error
function displayError(errorMessage) {
    const placeholder = document.querySelector('.placeholder');
    const responseContent = document.getElementById('response-content');

    if (placeholder) placeholder.style.display = 'none';
    responseContent.style.display = 'block';

    const statusCode = document.getElementById('status-code');
    const responseTime = document.getElementById('response-time');
    const responseBody = document.getElementById('response-body');

    statusCode.textContent = 'ERROR';
    statusCode.className = 'status-badge error';
    responseTime.textContent = 'N/A';
    responseBody.innerHTML = `<div class="error-message">${errorMessage}</div>`;
}

// Show loading state
function showLoading() {
    const placeholder = document.querySelector('.placeholder');
    if (placeholder) {
        placeholder.innerHTML = '<div class="spinner"></div><p>Sending request...</p>';
    }
}

// Refresh mock files
async function refreshMockFiles() {
    try {
        const response = await fetch('/api/mock/files');
        const data = await response.json();

        const select = document.getElementById('mock-file');
        select.innerHTML = '<option value="">Select a mock file...</option>';

        data.files.forEach(file => {
            const option = document.createElement('option');
            option.value = file;
            option.textContent = file;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading mock files:', error);
    }
}

// Create mock file modal
function showCreateMockModal() {
    document.getElementById('create-mock-modal').style.display = 'block';
}

function closeCreateMockModal() {
    document.getElementById('create-mock-modal').style.display = 'none';
}

// Create mock file
async function createMockFile() {
    const filename = document.getElementById('new-mock-filename').value;
    const contentText = document.getElementById('new-mock-content').value;

    if (!filename) {
        alert('Please enter a filename');
        return;
    }

    let content;
    try {
        content = JSON.parse(contentText);
    } catch (e) {
        alert('Invalid JSON content');
        return;
    }

    try {
        const response = await fetch('/api/mock/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                filename: filename,
                content: content
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert(data.message);
            closeCreateMockModal();
            refreshMockFiles();
            document.getElementById('new-mock-filename').value = '';
            document.getElementById('new-mock-content').value = '';
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        alert('Network error: ' + error.message);
    }
}

// Load recent logs
async function loadRecentLogs() {
    try {
        const response = await fetch('/api/logs');
        const data = await response.json();

        const logsList = document.getElementById('logs-list');

        if (data.logs.length === 0) {
            logsList.innerHTML = '<p style="color: #999;">No logs yet. Send a request to create logs.</p>';
            return;
        }

        logsList.innerHTML = '';

        data.logs.forEach(log => {
            const logItem = document.createElement('div');
            logItem.className = 'log-item';
            logItem.onclick = () => viewLog(log);

            // Parse log filename for display
            const parts = log.replace('request_', '').replace('.json', '').split('_');
            const date = parts[0];
            const time = parts.slice(1).join(':');

            logItem.innerHTML = `
                <div class="log-item-header">
                    <span class="log-method">${log}</span>
                    <span class="log-time">${date} ${time}</span>
                </div>
            `;

            logsList.appendChild(logItem);
        });
    } catch (error) {
        console.error('Error loading logs:', error);
    }
}

// View specific log
async function viewLog(filename) {
    try {
        const response = await fetch(`/api/logs/${filename}`);
        const data = await response.json();

        if (response.ok) {
            // Display log details in response panel
            const placeholder = document.querySelector('.placeholder');
            const responseContent = document.getElementById('response-content');

            if (placeholder) placeholder.style.display = 'none';
            responseContent.style.display = 'block';

            document.getElementById('status-code').textContent = data.response_status || 'N/A';
            document.getElementById('status-code').className = 'status-badge success';
            document.getElementById('response-time').textContent = data.response_time_ms + ' ms';
            document.getElementById('response-body').textContent = JSON.stringify(data.response_body, null, 2);
            document.getElementById('response-headers').textContent = JSON.stringify(data.response_headers, null, 2);
            document.getElementById('log-file').textContent = filename;
        }
    } catch (error) {
        console.error('Error viewing log:', error);
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('create-mock-modal');
    if (event.target === modal) {
        closeCreateMockModal();
    }
}

// Load recent logs on page load
document.addEventListener('DOMContentLoaded', function() {
    loadRecentLogs();
    refreshMockFiles();
});
