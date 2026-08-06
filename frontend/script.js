/**
 * Calculator frontend logic.
 *
 * Responsibility of this file:
 *  - Build up an expression string from button presses / keyboard input.
 *  - Render that expression (and, later, a result) to the display.
 *  - On "=" , send the expression to the backend for evaluation.
 *
 * IMPORTANT: This file intentionally does NOT evaluate math expressions
 * locally. All calculation is expected to happen server-side.
 */

(() => {
  "use strict";

  // ---------------------------------------------------------------------
  // DOM references
  // ---------------------------------------------------------------------
  const expressionEl = document.getElementById("expression");
  const resultEl = document.getElementById("result");
  const keypad = document.querySelector(".keypad");

  // ---------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------
  // `expression` holds exactly what the user has typed (e.g. "12+7×3").
  // `resultEl` shows either the live expression (while typing) or the
  // value returned by the backend once "=" has been pressed.
  let expression = "";
  let justEvaluated = false; // true right after a result has been shown

  // ---------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------
  function render() {
    expressionEl.textContent = expression;
    resultEl.textContent = expression === "" ? "0" : expression;
  }

  function showResult(value) {
    expressionEl.textContent = expression;
    resultEl.textContent = value;
  }

  function showError(message) {
    resultEl.textContent = message || "Error";
  }

  // ---------------------------------------------------------------------
  // Input handling
  // ---------------------------------------------------------------------
  function appendDigit(digit) {
    if (justEvaluated) {
      // Start a fresh expression after a result was shown
      expression = "";
      justEvaluated = false;
    }
    expression += digit;
    render();
  }

  function appendDecimal() {
    if (justEvaluated) {
      expression = "";
      justEvaluated = false;
    }

    // Find the current number segment (after the last operator)
    const lastSegment = expression.split(/[+\-×÷]/).pop();
    if (lastSegment.includes(".")) return; // avoid "1.2.3"

    expression += lastSegment === "" ? "0." : ".";
    render();
  }

  function appendOperator(operator) {
    if (expression === "" && operator !== "-") return; // nothing to operate on yet
    justEvaluated = false;

    const lastChar = expression.slice(-1);
    const isOperator = ["+", "-", "×", "÷"].includes(lastChar);

    if (isOperator) {
      // Replace the previous operator instead of stacking them
      expression = expression.slice(0, -1) + operator;
    } else {
      expression += operator;
    }
    render();
  }

  function clearAll() {
    expression = "";
    justEvaluated = false;
    render();
  }

  function deleteLast() {
    if (justEvaluated) {
      clearAll();
      return;
    }
    expression = expression.slice(0, -1);
    render();
  }

  // ---------------------------------------------------------------------
  // Equals — sends the expression to the backend
  // ---------------------------------------------------------------------
  async function evaluateExpression() {
    if (expression === "") return;

    // TODO: Replace this stub with the real backend call once the API
    // is available. Expected contract (to confirm with backend dev):
    //
    //   const response = await fetch("http://localhost:8000/calculate", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ expression }),
    //   });
    //
    //   if (!response.ok) throw new Error("Calculation failed");
    //
    //   const data = await response.json();
    //   showResult(data.result);
    //
    // For now we just log the intended request so the UI stays testable
    // without a running backend.
    console.log("TODO: POST expression to backend ->", expression);

    justEvaluated = true;
  }

  // ---------------------------------------------------------------------
  // Event delegation for the keypad
  // ---------------------------------------------------------------------
  keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, value } = button.dataset;

    switch (action) {
      case "digit":
        appendDigit(value);
        break;
      case "decimal":
        appendDecimal();
        break;
      case "operator":
        appendOperator(value);
        break;
      case "clear":
        clearAll();
        break;
      case "delete":
        deleteLast();
        break;
      case "equals":
        evaluateExpression();
        break;
      default:
        break;
    }
  });

  // ---------------------------------------------------------------------
  // Optional: basic keyboard support
  // ---------------------------------------------------------------------
  window.addEventListener("keydown", (event) => {
    const key = event.key;

    if (/^[0-9]$/.test(key)) {
      appendDigit(key);
    } else if (key === ".") {
      appendDecimal();
    } else if (key === "+" || key === "-") {
      appendOperator(key);
    } else if (key === "*") {
      appendOperator("×");
    } else if (key === "/") {
      event.preventDefault(); // avoid triggering browser quick-find
      appendOperator("÷");
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      evaluateExpression();
    } else if (key === "Backspace") {
      deleteLast();
    } else if (key === "Escape") {
      clearAll();
    }
  });

  // ---------------------------------------------------------------------
  // Initial render
  // ---------------------------------------------------------------------
  render();
})();