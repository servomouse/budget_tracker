## Family Budget Tracker
A simple and interactive web application for tracking family expenses with support for multiple currencies and detailed categorization.

### Features
- Interactive Pie Chart: Visualize expenses by category and drill down to see specific groups within each category.
- Multi-Currency Support: Automatically convert between Costa Rican colones (₡) and US dollars ($) using a fixed exchange rate (1 USD = 500 colones)
- Flexible Entry: Enter multiple prices at once (comma-separated) and specify currency with a dollar sign (e.g., "5000, 100$, 2500").
- Dynamic Autocomplete: Category and group inputs are automatically populated with existing values from your data.
- Date Range Filtering: View expenses for specific time periods.
- Data Import/Export: Save and load your budget data in JSON format.
- Responsive Design: Works on desktop and mobile devices.

### Installation
#### Prerequisites
    Python 3.6 or higher
    pip (Python package manager)
#### Steps
    Clone the repository: git clone https://github.com/servomouse/budget_tracker.git
    cd budget_tracker
    Install Flask: pip install flask
    Run the application: python app.py
    Open your web browser and navigate to: http://localhost:5000

### Usage
#### Adding Expenses
    Select a date using the date picker.
    Choose or type a category from the dropdown.
    Choose or type a group/name from the dropdown (filtered by the selected category).
    Enter the price(s):
    For colones: Just enter the amount (e.g., "5000").
    For dollars: Add a dollar sign (e.g., "100$").
    For multiple prices: Separate with commas (e.g., "5000, 100$, 2500").
    Click "Add" to save the expense.

#### Viewing Expenses
    The pie chart initially shows expenses by category.
    Click on any category sector to see the groups within that category.
    Click anywhere on the chart while viewing groups to return to the category view.
    Use the date range filters to view expenses for specific time periods.

#### Managing Data
    Import: Click "Import" to load budget data from a JSON file.
    Export: Click "Export" to download your current budget data as a JSON file.

### Project Structure
```
budget_tracker/
    ├── app.py              # Flask backend application
    ├── index.html          # Main HTML file
    ├── script.js           # Frontend JavaScript
    ├── styles.css          # CSS styles
    ├── budget_data.json    # Default data file (created automatically)
    └── README.md           # This file
```

### How It Works
    The application consists of a Flask backend that serves the web interface and handles data operations, and a frontend built with HTML, CSS, and JavaScript that provides an interactive user experience.

#### Backend:
    Serves the web interface
    Provides API endpoints for data operations (add, fetch, import, export)
    Manages data persistence in JSON format
#### Frontend:
    Interactive pie chart using Chart.js
    Dynamic forms with autocomplete functionality
    Real-time chart updates based on user interactions
    Contributing
    Contributions are welcome! If you'd like to contribute to this project, please follow these steps:

License
    This project is licensed under the MIT License.
