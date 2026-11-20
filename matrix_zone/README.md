# Northstar Shop

A responsive shopping web application built with Flask, HTML, CSS, and vanilla JavaScript. It includes a catalog, category filters, live search, a session-backed cart, quantity controls, and mock checkout.

## Run locally

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
flask --app app run --debug
```

Open `http://127.0.0.1:5000` in a browser.

## Test

```powershell
pytest
```

## Project structure

```
app.py               Flask routes and JSON cart API
templates/index.html Page structure
static/css/style.css Responsive visual design
static/js/app.js     Interactive storefront behavior
tests/test_app.py    Backend test cases
requirements.txt     Python dependencies
```

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/products` | List catalog products |
| GET | `/api/cart` | Read current session cart |
| POST | `/api/cart` | Add a product with `product_id` |
| PATCH | `/api/cart/<id>` | Change an item's `quantity` |
| POST | `/api/checkout` | Complete mock checkout |

The demo stores carts in Flask's signed session. Use a database and environment-provided secret key before a production deployment.
