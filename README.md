# Local API Tester

An offline testing tool for developers to simulate REST API requests without using online tools like Postman. Built with Python and Flask, this tool allows you to perform GET, POST, PUT, and DELETE requests against local endpoints or mock JSON files while logging response times, headers, and payload data for debugging.

## Features

- **Multiple HTTP Methods**: Support for GET, POST, PUT, and DELETE requests
- **Local Endpoint Testing**: Test against localhost or any accessible endpoint
- **Mock JSON Files**: Test with predefined mock data without running actual servers
- **Response Logging**: Automatic logging of all requests and responses
- **Detailed Metrics**: View response times, status codes, headers, and payload data
- **User-Friendly Interface**: Clean, modern web interface for easy testing
- **Offline Functionality**: Works completely offline - no internet required
- **Request History**: View and replay past requests from logs

## Installation

### Prerequisites

- Python 3.7 or higher
- pip (Python package installer)

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd local-api-tester
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Usage

### Starting the Application

Run the Flask application:

```bash
python app.py
```

The application will start on `http://localhost:5000`

You should see output like:
```
============================================================
🚀 Local API Tester Starting...
============================================================

📍 Access the application at: http://localhost:5000
📝 Logs will be saved in: ./logs/
🗂️  Mock files location: ./mock_data/

============================================================
```

### Testing Live Endpoints

1. Open your browser and navigate to `http://localhost:5000`
2. Select **Test Endpoint** mode
3. Choose the HTTP method (GET, POST, PUT, DELETE)
4. Enter the URL of the endpoint you want to test
5. Add custom headers if needed (in JSON format)
6. For POST/PUT requests, add the request body (in JSON format)
7. Click **Send Request**
8. View the response, including:
   - Status code
   - Response time
   - Response body
   - Response headers

### Testing with Mock Data

1. Select **Test Mock Data** mode
2. Choose from existing mock files or create a new one
3. Click **Test Mock** to load the mock response
4. The response will be displayed just like a real API call

### Creating Mock Files

1. Click **Create New Mock** in Mock Data mode
2. Enter a filename (e.g., `my-data.json`)
3. Paste your JSON content
4. Click **Create Mock File**
5. The file will be saved in the `mock_data/` directory

Sample mock files are included:
- `sample-users.json` - Example user data
- `sample-products.json` - Example product catalog
- `error-response.json` - Example error response

## Project Structure

```
local-api-tester/
├── app.py                  # Main Flask application
├── requirements.txt        # Python dependencies
├── templates/
│   └── index.html         # Web interface HTML
├── static/
│   ├── css/
│   │   └── style.css      # Styling
│   └── js/
│       └── app.js         # Frontend JavaScript
├── mock_data/             # Mock JSON files directory
│   ├── sample-users.json
│   ├── sample-products.json
│   └── error-response.json
└── logs/                  # Request/response logs directory
```

## API Endpoints

The application provides the following REST API endpoints:

### Test Endpoint
- **POST** `/api/test`
- Tests a real API endpoint
- Request body:
  ```json
  {
    "method": "GET|POST|PUT|DELETE",
    "url": "http://localhost:3000/api/endpoint",
    "headers": {},
    "body": {}
  }
  ```

### Test Mock Data
- **POST** `/api/mock`
- Tests against a mock JSON file
- Request body:
  ```json
  {
    "mock_file": "sample-users.json",
    "method": "GET"
  }
  ```

### List Mock Files
- **GET** `/api/mock/files`
- Returns list of available mock JSON files

### Create Mock File
- **POST** `/api/mock/create`
- Creates a new mock JSON file
- Request body:
  ```json
  {
    "filename": "my-mock.json",
    "content": {}
  }
  ```

### List Logs
- **GET** `/api/logs`
- Returns recent request logs (last 20)

### Get Specific Log
- **GET** `/api/logs/<filename>`
- Retrieves details of a specific log file

## Logging

All requests and responses are automatically logged to the `logs/` directory with the following format:

```json
{
  "timestamp": "2024-11-09_14-30-45",
  "method": "POST",
  "url": "http://localhost:3000/api/users",
  "request_headers": {},
  "request_body": {},
  "response_time_ms": 156.23,
  "response_status": 200,
  "response_headers": {},
  "response_body": {}
}
```

## Use Cases

### 1. Local Development
Test your local API endpoints during development without relying on external tools.

### 2. Pre-Deployment Validation
Validate endpoints before deploying to production servers.

### 3. Mock Testing
Test frontend applications against mock data before backend is ready.

### 4. API Debugging
Log and analyze request/response details for debugging purposes.

### 5. Offline Development
Work on API integration without internet connectivity.

## Examples

### Testing a Local Server

```
Method: POST
URL: http://localhost:3000/api/users
Headers: {"Content-Type": "application/json"}
Body: {
  "name": "John Doe",
  "email": "john@example.com"
}
```

### Testing with Mock Data

Simply select `sample-users.json` from the mock files dropdown and click "Test Mock".

## Troubleshooting

### Port Already in Use
If port 5000 is already in use, modify the port in `app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=5001)
```

### Connection Errors
- Ensure the target endpoint is running
- Check if firewalls are blocking the connection
- Verify the URL is correct

### JSON Parse Errors
- Validate your JSON syntax
- Use proper escaping for special characters
- Ensure Content-Type header is set correctly

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## License

This project is open source and available under the MIT License.

## Author

Built for developers who need a simple, offline API testing solution.
