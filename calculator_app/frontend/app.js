let tokens = [];
let currentNumber = "";
let justEvaluated = false;
let hasError = false;

const OPERATORS = new Set(["+", "-", "*", "/"]);
const OPERATOR_SYMBOLS = { "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7" };

const expressionEl = document.getElementById("expression");
const displayEl = document.getElementById("display");

const API_URL = "/api/calculate";



function renderExpression() {
  return tokens
    .map((t) => (OPERATORS.has(t) ? OPERATOR_SYMBOLS[t] : t))
    .join(" ");
}

function render() {
  expressionEl.textContent = renderExpression();

  displayEl.classList.remove("error-text");

  if (currentNumber !== "") {
    displayEl.textContent = currentNumber;
  } else if (tokens.length > 0 && !OPERATORS.has(tokens[tokens.length - 1])) {
    displayEl.textContent = tokens[tokens.length - 1];
  } else {
    displayEl.textContent = "0";
  }
}

function showError(message) {
  hasError = true;
  displayEl.textContent = message;
  displayEl.classList.add("error-text");
}

function resetAll() {
  tokens = [];
  currentNumber = "";
  justEvaluated = false;
  hasError = false;
  render();
}

function inputDigit(digit) {
  if (hasError) resetAll();

  if (justEvaluated) {
    tokens = [];
    currentNumber = "";
    justEvaluated = false;
  }

  currentNumber += digit;
  render();
}

function inputDecimal() {
  if (hasError) resetAll();

  if (justEvaluated) {
    tokens = [];
    currentNumber = "";
    justEvaluated = false;
  }

  if (currentNumber.includes(".")) return; // already has a decimal point
  currentNumber = currentNumber === "" ? "0." : currentNumber + ".";
  render();
}

function inputOperator(op) {
  if (hasError) resetAll();

  if (justEvaluated) {
    justEvaluated = false;
  }

  if (currentNumber !== "") {
    tokens.push(currentNumber);
    currentNumber = "";
  } else if (tokens.length > 0 && OPERATORS.has(tokens[tokens.length - 1])) {
    tokens[tokens.length - 1] = op;
    render();
    return;
  }

  if (tokens.length === 0) {
    return;
  }

  tokens.push(op);
  render();
}

function inputPercent() {
  
  if (hasError) {
    resetAll();
    return;
  }

  if (currentNumber !== "") {
    currentNumber = String(parseFloat(currentNumber) / 100);
  } else if (tokens.length > 0 && !OPERATORS.has(tokens[tokens.length - 1])) {
    const last = tokens.pop();
    tokens.push(String(parseFloat(last) / 100));
  } else {
    return; 
  }

  justEvaluated = false;
  render();
}

async function calculateResult() {
  if (hasError) {
    resetAll();
    return;
  }

  if (currentNumber !== "") {
    tokens.push(currentNumber);
    currentNumber = "";
  }

  if (tokens.length === 0) return;

  if (OPERATORS.has(tokens[tokens.length - 1])) {
    tokens.pop(); 
  }

  if (tokens.length === 0) return;

  const expression = tokens.join("");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression }),
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.error || "Error");
      tokens = [];
      currentNumber = "";
      return;
    }

    tokens = [String(data.result)];
    currentNumber = "";
    justEvaluated = true;
    render();
  } catch (err) {
    showError("No connection");
    tokens = [];
    currentNumber = "";
  }
}


document.querySelector(".buttons").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const value = btn.dataset.value;

  switch (action) {
    case "digit":
      inputDigit(value);
      break;
    case "decimal":
      inputDecimal();
      break;
    case "operator":
      inputOperator(value);
      break;
    case "percent":
      inputPercent();
      break;
    case "equals":
      calculateResult();
      break;
    case "clear":
      resetAll();
      break;
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") inputDigit(e.key);
  else if (e.key === ".") inputDecimal();
  else if (["+", "-", "*", "/"].includes(e.key)) inputOperator(e.key);
  else if (e.key === "%") inputPercent();
  else if (e.key === "Enter" || e.key === "=") calculateResult();
  else if (e.key === "Escape") resetAll();
});

render();