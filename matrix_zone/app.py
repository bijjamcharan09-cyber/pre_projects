from __future__ import annotations

from flask import Flask, jsonify, render_template, request, session


app = Flask(__name__)
app.config["SECRET_KEY"] = "change-this-secret-before-production"

PRODUCTS = [
    {"id": 1, "name": "Wireless Headphones", "category": "Audio", "price": 79.99, "emoji": "🎧", "image": "/static/images/headphones.jpg", "description": "Comfortable, clear sound for every day."},
    {"id": 2, "name": "Minimal Watch", "category": "Accessories", "price": 129.00, "emoji": "⌚", "image": "/static/images/watch.jpg", "description": "A refined everyday timepiece."},
    {"id": 3, "name": "Canvas Backpack", "category": "Bags", "price": 54.50, "emoji": "🎒", "image": "/static/images/backpack.jpg", "description": "Roomy and ready for the commute."},
    {"id": 4, "name": "Ceramic Mug", "category": "Home", "price": 18.00, "emoji": "☕", "image": "/static/images/mug.jpg", "description": "A warm start to your morning ritual."},
    {"id": 5, "name": "Desk Lamp", "category": "Home", "price": 42.75, "emoji": "💡", "image": "/static/images/lamp.jpg", "description": "Soft, focused light for your workspace."},
    {"id": 6, "name": "Everyday Sneakers", "category": "Fashion", "price": 89.00, "emoji": "👟", "image": "/static/images/sneakers.jpg", "description": "Lightweight comfort that goes anywhere."},
]


def product_by_id(product_id: int):
    return next((product for product in PRODUCTS if product["id"] == product_id), None)


def cart_details():
    cart = session.get("cart", {})
    items, total = [], 0.0
    for key, quantity in cart.items():
        product = product_by_id(int(key))
        if product and quantity > 0:
            item = {**product, "quantity": quantity, "line_total": round(product["price"] * quantity, 2)}
            items.append(item)
            total += item["line_total"]
    return {"items": items, "count": sum(item["quantity"] for item in items), "total": round(total, 2)}


@app.route("/")
def index():
    return render_template("index.html")


@app.get("/api/products")
def products():
    return jsonify(PRODUCTS)


@app.get("/api/cart")
def get_cart():
    return jsonify(cart_details())


@app.post("/api/cart")
def add_to_cart():
    data = request.get_json(silent=True) or {}
    product = product_by_id(data.get("product_id", 0))
    if not product:
        return jsonify({"error": "Product not found."}), 404
    cart = session.get("cart", {})
    key = str(product["id"])
    cart[key] = cart.get(key, 0) + 1
    session["cart"] = cart
    return jsonify(cart_details()), 201


@app.patch("/api/cart/<int:product_id>")
def update_cart(product_id):
    data = request.get_json(silent=True) or {}
    quantity = data.get("quantity")
    if not isinstance(quantity, int) or quantity < 0:
        return jsonify({"error": "Quantity must be a non-negative integer."}), 400
    if not product_by_id(product_id):
        return jsonify({"error": "Product not found."}), 404
    cart = session.get("cart", {})
    key = str(product_id)
    if quantity == 0:
        cart.pop(key, None)
    else:
        cart[key] = quantity
    session["cart"] = cart
    return jsonify(cart_details())


@app.post("/api/checkout")
def checkout():
    cart = cart_details()
    if not cart["items"]:
        return jsonify({"error": "Your cart is empty."}), 400
    session["cart"] = {}
    return jsonify({"message": "Order placed! Thanks for shopping with us.", "total": cart["total"]})


if __name__ == "__main__":
    app.run(debug=True)
