# Calculator App

A simple full-stack calculator with a Flask backend and a vanilla HTML/CSS/JS frontend.

## Project Structure

```
calculator-app/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── backend/
│   └── server.py
│
├── tests/
│   └── test_calculator.py
│
├── requirements.txt
└── README.md
```

## Setup

1. **Create a virtual environment (recommended)**
   ```bash
   python -m venv venv
   source venv/bin/activate   # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

## Running the App

```bash
python backend/server.py
```

Then open your browser to **http://localhost:5000**. The Flask server serves both the API and the frontend.

## API

**POST** `/api/calculate`

Request body:
```json
{
  "operation": "add",
  "a": 5,
  "b": 3
}
```

`operation` can be `add`, `subtract`, `multiply`, or `divide`.

Response:
```json
{
  "result": 8
}
```

Errors (e.g. divide by zero, missing fields) return a `400` status with an `error` message.

## Running Tests

```bash
pytest tests/test_calculator.py
```

Tests cover both the core arithmetic logic and the Flask API endpoints (success cases, divide-by-zero, missing fields, invalid input).

## Notes

- The frontend calls the backend at a relative path (`/api/calculate`), so it works out of the box when served by Flask. If you serve the frontend separately (e.g. a different port), update `API_URL` in `app.js` to the full backend URL.