import pytest

from app import app


@pytest.fixture()
def client():
    app.config.update(TESTING=True, SECRET_KEY="test-secret")
    with app.test_client() as client:
        yield client


def test_home_page_loads(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"NORTH" in response.data


def test_products_are_available(client):
    response = client.get("/api/products")
    assert response.status_code == 200
    assert len(response.get_json()) == 6


def test_cart_add_update_and_checkout(client):
    response = client.post("/api/cart", json={"product_id": 1})
    assert response.status_code == 201
    assert response.get_json()["count"] == 1
    response = client.patch("/api/cart/1", json={"quantity": 3})
    assert response.get_json()["items"][0]["quantity"] == 3
    assert client.post("/api/checkout").status_code == 200
    assert client.get("/api/cart").get_json()["count"] == 0


def test_rejects_invalid_products_and_quantity(client):
    assert client.post("/api/cart", json={"product_id": 99}).status_code == 404
    assert client.patch("/api/cart/1", json={"quantity": -1}).status_code == 400
    assert client.post("/api/checkout").status_code == 400
