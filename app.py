from flask import Flask, render_template, request, jsonify
import requests
import json
import time
import os
from datetime import datetime

app = Flask(__name__)

# Configure logs directory
LOGS_DIR = 'logs'
MOCK_DATA_DIR = 'mock_data'

if not os.path.exists(LOGS_DIR):
    os.makedirs(LOGS_DIR)

if not os.path.exists(MOCK_DATA_DIR):
    os.makedirs(MOCK_DATA_DIR)


def log_request(method, url, headers, body, response_data, response_time):
    """Log request and response details to a file"""
    timestamp = datetime.now().strftime('%Y-%m-%d_%H-%M-%S')
    log_filename = f"{LOGS_DIR}/request_{timestamp}.json"

    log_entry = {
        'timestamp': timestamp,
        'method': method,
        'url': url,
        'request_headers': headers,
        'request_body': body,
        'response_time_ms': response_time,
        'response_status': response_data.get('status_code'),
        'response_headers': response_data.get('headers'),
        'response_body': response_data.get('body')
    }

    with open(log_filename, 'w') as f:
        json.dump(log_entry, f, indent=2)

    return log_filename


@app.route('/')
def index():
    """Render the main testing interface"""
    return render_template('index.html')


@app.route('/api/test', methods=['POST'])
def test_endpoint():
    """
    Test an API endpoint and return response details
    Supports GET, POST, PUT, DELETE methods
    """
    try:
        data = request.json
        method = data.get('method', 'GET').upper()
        url = data.get('url', '')
        headers = data.get('headers', {})
        body = data.get('body', {})

        # Validate URL
        if not url:
            return jsonify({'error': 'URL is required'}), 400

        # Start timing
        start_time = time.time()

        # Make the request based on method
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, headers=headers, json=body, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, headers=headers, json=body, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return jsonify({'error': f'Unsupported method: {method}'}), 400

            # Calculate response time
            response_time = round((time.time() - start_time) * 1000, 2)  # in milliseconds

            # Parse response
            try:
                response_body = response.json()
            except:
                response_body = response.text

            response_data = {
                'status_code': response.status_code,
                'headers': dict(response.headers),
                'body': response_body,
                'response_time': response_time
            }

            # Log the request
            log_file = log_request(method, url, headers, body, response_data, response_time)
            response_data['log_file'] = log_file

            return jsonify(response_data), 200

        except requests.exceptions.Timeout:
            return jsonify({'error': 'Request timeout'}), 408
        except requests.exceptions.ConnectionError:
            return jsonify({'error': 'Connection error - could not reach the endpoint'}), 503
        except requests.exceptions.RequestException as e:
            return jsonify({'error': f'Request failed: {str(e)}'}), 500

    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500


@app.route('/api/mock', methods=['POST'])
def test_mock():
    """
    Test against a mock JSON file
    """
    try:
        data = request.json
        mock_file = data.get('mock_file', '')
        method = data.get('method', 'GET').upper()

        if not mock_file:
            return jsonify({'error': 'Mock file name is required'}), 400

        mock_path = os.path.join(MOCK_DATA_DIR, mock_file)

        if not os.path.exists(mock_path):
            return jsonify({'error': f'Mock file not found: {mock_file}'}), 404

        # Start timing
        start_time = time.time()

        # Read mock data
        with open(mock_path, 'r') as f:
            mock_data = json.load(f)

        # Calculate response time
        response_time = round((time.time() - start_time) * 1000, 2)

        response_data = {
            'status_code': 200,
            'headers': {'Content-Type': 'application/json', 'X-Mock': 'true'},
            'body': mock_data,
            'response_time': response_time,
            'mock': True
        }

        # Log the request
        log_file = log_request(method, f'mock://{mock_file}', {}, {}, response_data, response_time)
        response_data['log_file'] = log_file

        return jsonify(response_data), 200

    except json.JSONDecodeError:
        return jsonify({'error': 'Invalid JSON in mock file'}), 400
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500


@app.route('/api/mock/files', methods=['GET'])
def list_mock_files():
    """List available mock JSON files"""
    try:
        files = [f for f in os.listdir(MOCK_DATA_DIR) if f.endswith('.json')]
        return jsonify({'files': files}), 200
    except Exception as e:
        return jsonify({'error': f'Error listing files: {str(e)}'}), 500


@app.route('/api/mock/create', methods=['POST'])
def create_mock_file():
    """Create a new mock JSON file"""
    try:
        data = request.json
        filename = data.get('filename', '')
        content = data.get('content', {})

        if not filename:
            return jsonify({'error': 'Filename is required'}), 400

        if not filename.endswith('.json'):
            filename += '.json'

        mock_path = os.path.join(MOCK_DATA_DIR, filename)

        with open(mock_path, 'w') as f:
            json.dump(content, f, indent=2)

        return jsonify({'message': f'Mock file created: {filename}'}), 201

    except Exception as e:
        return jsonify({'error': f'Error creating mock file: {str(e)}'}), 500


@app.route('/api/logs', methods=['GET'])
def list_logs():
    """List recent log files"""
    try:
        files = sorted([f for f in os.listdir(LOGS_DIR) if f.endswith('.json')], reverse=True)
        return jsonify({'logs': files[:20]}), 200  # Return last 20 logs
    except Exception as e:
        return jsonify({'error': f'Error listing logs: {str(e)}'}), 500


@app.route('/api/logs/<filename>', methods=['GET'])
def get_log(filename):
    """Retrieve a specific log file"""
    try:
        log_path = os.path.join(LOGS_DIR, filename)

        if not os.path.exists(log_path):
            return jsonify({'error': 'Log file not found'}), 404

        with open(log_path, 'r') as f:
            log_data = json.load(f)

        return jsonify(log_data), 200

    except Exception as e:
        return jsonify({'error': f'Error reading log: {str(e)}'}), 500


if __name__ == '__main__':
    print("=" * 60)
    print("🚀 Local API Tester Starting...")
    print("=" * 60)
    print("\n📍 Access the application at: http://localhost:5000")
    print("📝 Logs will be saved in: ./logs/")
    print("🗂️  Mock files location: ./mock_data/\n")
    print("=" * 60)
    app.run(debug=True, host='0.0.0.0', port=5000)
