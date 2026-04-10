export function initUI() {
    // 1. Splash Screen Logic
    const splash = document.getElementById("splash-preloader");
    setTimeout(() => {
        if(splash) splash.classList.add('hide');
    }, 800); // Wait 800ms to simulate app loading

    // 2. Theme Logic
    const themeToggle = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("calcTheme") || "light";
    if (savedTheme === "dark" && themeToggle) {
        themeToggle.checked = true;
        document.documentElement.setAttribute("data-theme", "dark");
    }

    if(themeToggle) {
        themeToggle.addEventListener("change", (e) => {
            if (e.target.checked) {
                document.documentElement.setAttribute("data-theme", "dark");
                localStorage.setItem("calcTheme", "dark");
            } else {
                document.documentElement.removeAttribute("data-theme");
                localStorage.setItem("calcTheme", "light");
            }
        });
    }

    // 3. Routing Logic (Hub <-> Tool View)
    const homeView = document.getElementById('home-view');
    const toolWrapper = document.getElementById('tool-view-wrapper');
    const toolHeader = document.getElementById('tool-header');
    const backBtn = document.getElementById('backBtn');
    const toggleHistoryBtn = document.getElementById('toggleHistory');
    const currentToolTitle = document.getElementById('currentToolTitle');

    const cards = document.querySelectorAll('.calc-card');
    const views = document.querySelectorAll('.tool-view');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const targetId = `view-${card.getAttribute('data-target')}`;
            const titleStr = card.querySelector('h4').innerText;

            // Hide Home, Show Tool Container
            homeView.classList.remove('active');
            homeView.style.display = 'none';
            toolHeader.style.display = 'flex';
            toolWrapper.classList.add('active');
            toolWrapper.style.display = 'block';

            currentToolTitle.innerText = titleStr;

            // Show Specific Tool
            views.forEach(view => {
                if (view.id === targetId) view.classList.add('active');
                else view.classList.remove('active');
            });

            // Toggle Standard Calc History Button
            if (targetId === 'view-standard') toggleHistoryBtn.style.display = 'flex';
            else toggleHistoryBtn.style.display = 'none';
            window.scrollTo(0, 0);
        });
    });

    if(backBtn) {
        backBtn.addEventListener('click', () => {
            // Hide Tool Container, Show Home
            toolWrapper.classList.remove('active');
            toolWrapper.style.display = 'none';
            toolHeader.style.display = 'none';
            homeView.classList.add('active');
            homeView.style.display = 'block';
        });
    }

    // 4. Search Filter
    const searchBar = document.getElementById('searchBar');
    if(searchBar) {
        searchBar.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            cards.forEach(card => {
                const text = card.querySelector('h4').innerText.toLowerCase() + " " + card.querySelector('p').innerText.toLowerCase();
                if (text.includes(query)) card.style.display = 'flex';
                else card.style.display = 'none';
            });
        });
    }

    // Also link Logo back to home
    const logoBtn = document.getElementById('logoBtn');
    if(logoBtn) logoBtn.addEventListener('click', () => backBtn.click());
}

export function initStandardCalc() {
    const expressionEl = document.getElementById("expression");
    const currentInputEl = document.getElementById("currentInput");

    const historyPanel = document.getElementById("historyPanel");
    const historyList = document.getElementById("historyList");
    const toggleHistoryBtn = document.getElementById("toggleHistory");
    const closeHistoryBtn = document.getElementById("closeHistory");
    const clearHistoryBtn = document.getElementById("clearHistory");

    // Check if standard calc exists on page
    if (!currentInputEl) return;

    let currentInput = "0";
    let expression = "";
    let history = JSON.parse(localStorage.getItem("calcHistory")) || [];
    let isCalculated = false;

    renderHistory();

    toggleHistoryBtn.addEventListener("click", () => historyPanel.style.display = 'block');
    closeHistoryBtn.addEventListener("click", () => historyPanel.style.display = 'none');

    clearHistoryBtn.addEventListener("click", () => {
        history = [];
        localStorage.removeItem("calcHistory");
        renderHistory();
    });

    function renderHistory() {
        historyList.innerHTML = "";
        if (history.length === 0) {
            historyList.innerHTML = "<p style='color: var(--text-muted); text-align: center;'>No history yet</p>";
            return;
        }
        history.forEach(item => {
            const div = document.createElement("div");
            div.className = "history-item";
            div.innerHTML = `<div class="hist-expr">${item.expr} =</div><div class="hist-res">${item.res}</div>`;
            div.style.marginBottom = "10px";
            div.style.cursor = "pointer";
            div.style.borderBottom = "1px solid var(--calc-border)";
            div.addEventListener("click", () => {
                currentInput = item.res;
                expression = "";
                updateDisplay();
                historyPanel.style.display = 'none';
            });
            historyList.appendChild(div);
        });
    }

    function addToHistory(expr, res) {
        history.unshift({ expr, res });
        if (history.length > 20) history.pop();
        localStorage.setItem("calcHistory", JSON.stringify(history));
        renderHistory();
    }

    function updateDisplay() {
        if (currentInputEl) {
            currentInputEl.textContent = currentInput || "0";
            currentInputEl.scrollLeft = currentInputEl.scrollWidth;
        }
        if (expressionEl) expressionEl.textContent = expression;
    }

    function calculate() {
        if (!expression && !currentInput) return;
        let fullExpr = expression + currentInput;
        let evalStr = fullExpr
            .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\^/g, "**")
            .replace(/pi/g, "Math.PI").replace(/e/g, "Math.E")
            .replace(/sin\(/g, "Math.sin(").replace(/cos\(/g, "Math.cos(").replace(/tan\(/g, "Math.tan(")
            .replace(/ln\(/g, "Math.log(").replace(/log\(/g, "Math.log10(").replace(/sqrt\(/g, "Math.sqrt(");
        evalStr = evalStr.replace(/(\d+)!/g, "factorial($1)");

        try {
            const factorial = (n) => {
                if (n < 0) return NaN;
                if (n === 0 || n === 1) return 1;
                let res = 1;
                for (let i = 2; i <= n; i++) res *= i;
                return res;
            };
            const result = new Function('factorial', 'return ' + evalStr)(factorial);
            if (!isFinite(result)) throw new Error("Math Error");

            const n = parseFloat(result);
            let stringNum = n.toString();
            if (stringNum.length > 15) stringNum = Number(n.toFixed(10)).toString();

            addToHistory(fullExpr.replace(/Math\.PI/g, "π").replace(/Math\.E/g, "e"), stringNum);
            expression = fullExpr + " =";
            currentInput = stringNum;
            isCalculated = true;
        } catch (e) {
            currentInput = "Error";
            isCalculated = true;
        }
    }

    function handleInput(action, isNum = false) {
        if (isCalculated && isNum) { currentInput = ""; expression = ""; isCalculated = false; }
        else if (isCalculated) { expression = ""; isCalculated = false; }

        switch (action) {
            case "clear": currentInput = "0"; expression = ""; break;
            case "delete":
                if (currentInput === "Error" || currentInput === "NaN") currentInput = "0";
                else if (currentInput.length > 1) currentInput = currentInput.slice(0, -1);
                else currentInput = "0";
                break;
            case "calculate": calculate(); break;
            case "add": case "subtract": case "multiply": case "divide": case "power":
                const ops = { add: "+", subtract: "−", multiply: "×", divide: "÷", power: "^" };
                if (currentInput === "Error") break;
                if (currentInput !== "") { expression += ` ${currentInput} ${ops[action]} `; currentInput = ""; }
                else if (expression.length > 0) expression = expression.slice(0, -2) + ops[action] + " ";
                break;
            case "decimal": if (!currentInput.includes(".")) currentInput += currentInput === "" ? "0." : "."; break;
            case "percent": if (currentInput !== "" && currentInput !== "Error") currentInput = (parseFloat(currentInput) / 100).toString(); break;
            case "inv": if (currentInput !== "" && currentInput !== "Error") currentInput = (1 / parseFloat(currentInput)).toString(); break;
            case "sq": if (currentInput !== "" && currentInput !== "Error") currentInput = (parseFloat(currentInput) ** 2).toString(); break;
            case "fact": if (currentInput !== "" && currentInput !== "Error") currentInput += "!"; break;
            case "open-paren": currentInput = (currentInput === "0") ? "(" : currentInput + "("; break;
            case "close-paren": currentInput += ")"; break;
            case "sin": case "cos": case "tan": case "log": case "ln": case "sqrt":
                currentInput = (currentInput === "0" || currentInput === "") ? `${action}(` : currentInput + `${action}(`; break;
            case "pi": currentInput = (currentInput === "0" || currentInput === "") ? "pi" : currentInput + "pi"; break;
            case "e": currentInput = (currentInput === "0" || currentInput === "") ? "e" : currentInput + "e"; break;
            default: // Numbers
                currentInput = (currentInput === "0") ? action : currentInput + action; break;
        }
        updateDisplay();
    }

    document.querySelectorAll("#view-standard .btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const action = btn.getAttribute("data-action");
            const isNum = btn.classList.contains("btn-num") && action !== "decimal";
            handleInput(action, isNum);
        });
    });
}
