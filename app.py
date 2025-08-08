from flask import Flask, request, jsonify, send_file
import json
import os
from datetime import datetime

app = Flask(__name__, static_folder='.', static_url_path='')

# Global variables
budget_data = {}
DATA_FILE = 'budget_data.json'
EXCHANGE_RATE = 500  # 1 USD = 500 Costa Rican colones

# Load data from file at startup
def load_data():
    global budget_data
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            budget_data = json.load(f)
    else:
        budget_data = {}

# Save data to file
def save_data():
    with open(DATA_FILE, 'w') as f:
        json.dump(budget_data, f, indent=4)

# Initialize data
load_data()

@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/api/data', methods=['GET'])
def get_data():
    return jsonify(budget_data)

@app.route('/api/add_item', methods=['POST'])
def add_item():
    data = request.json
    date = data['date']
    category = data['category']
    group = data['group']
    prices = data['prices']  # Now expecting an array of prices
    
    # Initialize date if not exists
    if date not in budget_data:
        budget_data[date] = {}
    
    # Initialize category if not exists
    if category not in budget_data[date]:
        budget_data[date][category] = {}
    
    # Initialize group if not exists
    if group not in budget_data[date][category]:
        budget_data[date][category][group] = []
    
    # Add all prices to group
    budget_data[date][category][group].extend(prices)
    
    # Save to file
    save_data()
    
    return jsonify({'status': 'success'})

@app.route('/api/export', methods=['GET'])
def export_data():
    return send_file(DATA_FILE, as_attachment=True)

@app.route('/api/import', methods=['POST'])
def import_data():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file:
        try:
            content = file.read().decode('utf-8')
            global budget_data
            budget_data = json.loads(content)
            save_data()
            return jsonify({'status': 'success'})
        except Exception as e:
            return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True)