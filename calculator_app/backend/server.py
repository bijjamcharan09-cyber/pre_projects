from flask import Flask, request, jsonify, send_from_directory
import os
import re

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")

# Matches a decimal or integer number, or a single +-*/ operator.
TOKEN_RE = re.compile(r"\d+\.\d+|\d+\.|\.\d+|\d+|[+\-*/]")


class ExpressionError(Exception):
    """Raised for any malformed or invalid expression."""
    pass


def tokenize(expression: str):
    """Turn a string like '12+3*4' into ['12', '+', '3', '*', '4'].

    Raises ExpressionError if the expression contains anything other
    than digits, a single decimal point per number, and +-*/ characters.
    """
    cleaned = expression.replace(" ", "")
    if not cleaned:
        raise ExpressionError("Expression is empty.")

    tokens = TOKEN_RE.findall(cleaned)


    if "".join(tokens) != cleaned:
        raise ExpressionError("Expression contains invalid characters.")

    return tokens


def validate_structure(tokens):
    """Ensure tokens strictly alternate number, operator, number, ... """
    operators = {"+", "-", "*", "/"}

    if not tokens:
        raise ExpressionError("Expression is empty.")

    # Must start and end with a number
    if tokens[0] in operators:
        raise ExpressionError("Expression cannot start with an operator.")
    if tokens[-1] in operators:
        raise ExpressionError("Expression cannot end with an operator.")

    expect_number = True
    for tok in tokens:
        is_operator = tok in operators
        if expect_number and is_operator:
            raise ExpressionError("Expected a number but found an operator.")
        if not expect_number and not is_operator:
            raise ExpressionError("Expected an operator but found a number.")
        expect_number = is_operator


def evaluate(expression: str) -> float:
    """Evaluate a chained arithmetic expression with * / before + -."""
    tokens = tokenize(expression)
    validate_structure(tokens)

   
    pass1 = [tokens[0]]
    i = 1
    while i < len(tokens):
        op = tokens[i]
        num = float(tokens[i + 1])
        if op in ("*", "/"):
            prev = float(pass1.pop())
            if op == "*":
                pass1.append(prev * num)
            else:
                if num == 0:
                    raise ExpressionError("Cannot divide by zero.")
                pass1.append(prev / num)
        else:
            pass1.append(op)
            pass1.append(num)
        i += 2

    result = float(pass1[0])
    i = 1
    while i < len(pass1):
        op = pass1[i]
        num = float(pass1[i + 1])
        if op == "+":
            result += num
        else:  # '-'
            result -= num
        i += 2

    return result


@app.route("/")
def serve_index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/calculate", methods=["POST"])
def api_calculate():
    """
    Expects JSON body: { "expression": "12+3*4-2" }
    Returns: { "result": 22 }  or  { "error": "..." } with a 400 status.
    """
    data = request.get_json(silent=True) or {}
    expression = data.get("expression")

    if expression is None or not isinstance(expression, str):
        return jsonify({"error": "Field 'expression' (string) is required."}), 400

    try:
        result = evaluate(expression)
    except ExpressionError as e:
        return jsonify({"error": str(e)}), 400

    if result == int(result):
        result = int(result)

    return jsonify({"result": result})


@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=app.config["DEBUG"])