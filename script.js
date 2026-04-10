// ==========================================
// BOOT & ROUTING LOGIC
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    // 1. Splash Screen Logic
    const splash = document.getElementById("splash-preloader");
    setTimeout(() => {
        splash.classList.add('hide');
    }, 800); // Wait 800ms to simulate app loading

    // 2. Theme Logic
    const themeToggle = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("calcTheme") || "light";
    if (savedTheme === "dark") {
        themeToggle.checked = true;
        document.documentElement.setAttribute("data-theme", "dark");
    }

    themeToggle.addEventListener("change", (e) => {
        if (e.target.checked) {
            document.documentElement.setAttribute("data-theme", "dark");
            localStorage.setItem("calcTheme", "dark");
        } else {
            document.documentElement.removeAttribute("data-theme");
            localStorage.setItem("calcTheme", "light");
        }
    });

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

    backBtn.addEventListener('click', () => {
        // Hide Tool Container, Show Home
        toolWrapper.classList.remove('active');
        toolWrapper.style.display = 'none';
        toolHeader.style.display = 'none';
        homeView.classList.add('active');
        homeView.style.display = 'block';
    });

    // 4. Search Filter
    const searchBar = document.getElementById('searchBar');
    searchBar.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        cards.forEach(card => {
            const text = card.querySelector('h4').innerText.toLowerCase() + " " + card.querySelector('p').innerText.toLowerCase();
            if (text.includes(query)) card.style.display = 'flex';
            else card.style.display = 'none';
        });
    });

    // Also link Logo back to home
    document.getElementById('logoBtn').addEventListener('click', () => backBtn.click());
});


// ==========================================
// STANDARD CALCULATOR LOGIC
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    const expressionEl = document.getElementById("expression");
    const currentInputEl = document.getElementById("currentInput");

    const historyPanel = document.getElementById("historyPanel");
    const historyList = document.getElementById("historyList");
    const toggleHistoryBtn = document.getElementById("toggleHistory");
    const closeHistoryBtn = document.getElementById("closeHistory");
    const clearHistoryBtn = document.getElementById("clearHistory");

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
});


// ==========================================
// SPECIALIZED CALCULATORS LOGIC
// ==========================================

const getVal = (id) => parseFloat(document.getElementById(id).value);
const setRes = (id, html) => { document.getElementById(id).innerHTML = html; }

function calcBMI() {
    let w = getVal('bmi-weight');
    let h = getVal('bmi-height');
    const wUnit = document.getElementById('bmi-weight-unit').value;
    const hUnit = document.getElementById('bmi-height-unit').value;

    if (!w || !h) return setRes('bmi-result', 'Please enter valid values');

    // Normalize to kg and meters
    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54; // convert inch to cm

    h = h / 100; // convert cm to m

    const bmi = (w / (h * h)).toFixed(1);
    let cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal weight" : bmi < 30 ? "Overweight" : "Obese";
    setRes('bmi-result', `${bmi} <br><span style="font-size:1rem;color:var(--text-muted);">${cat}</span>`);
}

function calcSIP() {
    const p = getVal('sip-amount'); const i = getVal('sip-rate') / 100 / 12; const n = getVal('sip-years') * 12;
    if (!p || !i || !n) return setRes('sip-result', 'Please enter valid values');
    const m = p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    setRes('sip-result', `Expected Amount:<br>₹${Math.round(m).toLocaleString()}`);
}

function calcGST(type) {
    const amt = getVal('gst-amount'); const rate = getVal('gst-rate');
    if (!amt || !rate) return setRes('gst-result', 'Please enter valid values');
    if (type === 'add') {
        const gst = amt * (rate / 100);
        setRes('gst-result', `Total: ${amt + gst} <br><span style="font-size:1rem;color:var(--text-muted);">GST: ${gst}</span>`);
    } else {
        const preGst = amt / (1 + (rate / 100));
        setRes('gst-result', `Original: ${preGst.toFixed(2)} <br><span style="font-size:1rem;color:var(--text-muted);">GST Removed: ${(amt - preGst).toFixed(2)}</span>`);
    }
}

function calcBMR() {
    const gen = document.getElementById('bmr-gender').value; const age = getVal('bmr-age'); const w = getVal('bmr-weight'); const h = getVal('bmr-height');
    if (!age || !w || !h) return setRes('bmr-result', 'Please enter valid values');
    let bmr = (10 * w) + (6.25 * h) - (5 * age);
    bmr += gen === 'male' ? 5 : -161;
    setRes('bmr-result', `${Math.round(bmr)} Calories/day`);
}

function calcQuad() {
    const a = getVal('quad-a'), b = getVal('quad-b'), c = getVal('quad-c');
    if (isNaN(a) || isNaN(b) || isNaN(c)) return setRes('quad-result', 'Enter a, b, and c');
    const d = (b * b) - (4 * a * c);
    if (d < 0) return setRes('quad-result', 'Complex Roots');
    const r1 = (-b + Math.sqrt(d)) / (2 * a); const r2 = (-b - Math.sqrt(d)) / (2 * a);
    setRes('quad-result', `x = ${r1.toFixed(2)}, x = ${r2.toFixed(2)}`);
}

function calcOhm() {
    let v = getVal('ohm-v'), i = getVal('ohm-i'), r = getVal('ohm-r');
    if (!isNaN(v) && !isNaN(i) && isNaN(r)) document.getElementById('ohm-r').value = v / i;
    else if (!isNaN(v) && !isNaN(r) && isNaN(i)) document.getElementById('ohm-i').value = v / r;
    else if (!isNaN(i) && !isNaN(r) && isNaN(v)) document.getElementById('ohm-v').value = i * r;
    setRes('ohm-result', 'Calculated!');
}
function clearOhm() {
    ['ohm-v', 'ohm-i', 'ohm-r'].forEach(id => document.getElementById(id).value = '');
    setRes('ohm-result', '--');
}

function calcDiscount() {
    const p = getVal('disc-price'), d = getVal('disc-percent');
    if (!p || !d) return setRes('disc-result', 'Enter values');
    const save = p * (d / 100);
    setRes('disc-result', `Final: ${p - save} <br><span style="font-size:1rem;color:var(--text-muted);">Saved: ${save}</span>`);
}

function calcFuel() {
    const d = getVal('fuel-dist'), e = getVal('fuel-eff'), p = getVal('fuel-price');
    if (!d || !e || !p) return setRes('fuel-result', 'Enter values');
    const liters = d / e; const cost = liters * p;
    setRes('fuel-result', `Cost: ${cost.toFixed(2)} <br><span style="font-size:1rem;color:var(--text-muted);">Fuel: ${liters.toFixed(2)} L</span>`);
}

function calcSleep() {
    const w = document.getElementById('sleep-wake').value;
    if (!w) return setRes('sleep-result', 'Select a wakeup time');
    const [h, m] = w.split(':').map(Number);
    let date = new Date(); date.setHours(h, m, 0);
    let times = [];
    for (let i = 6; i >= 3; i--) {
        let bedTime = new Date(date.getTime() - (i * 90 + 15) * 60000);
        times.push(bedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
    setRes('sleep-result', `Optimal bedtimes:<br><b>${times.join('</b> OR <b>')}</b>`);
}

let bpmTaps = [];
document.addEventListener("DOMContentLoaded", () => {
    const tapBtn = document.getElementById('bpm-tap-btn');
    if (!tapBtn) return;
    tapBtn.addEventListener('click', () => {
        const now = Date.now();
        bpmTaps.push(now);
        if (bpmTaps.length > 5) bpmTaps.shift();
        if (bpmTaps.length > 1) {
            let intervals = [];
            for (let i = 1; i < bpmTaps.length; i++) intervals.push(bpmTaps[i] - bpmTaps[i - 1]);
            const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
            const bpm = Math.round(60000 / avg);
            setRes('bpm-result', `${bpm} BPM`);
        } else {
            setRes('bpm-result', `Keep tapping...`);
        }
    });
});
function resetBPM() { bpmTaps = []; setRes('bpm-result', '0 BPM'); }

// ==========================================
// WAVE 2: NEW CALCULATORS
// ==========================================

function calcAge() {
    const dob = new Date(document.getElementById('age-dob').value);
    const target = new Date(document.getElementById('age-target').value || new Date());
    if (isNaN(dob.getTime())) return setRes('age-result', 'Enter Date of Birth');

    let years = target.getFullYear() - dob.getFullYear();
    let months = target.getMonth() - dob.getMonth();
    let days = target.getDate() - dob.getDate();

    if (days < 0) {
        months--;
        const lastMonth = new Date(target.getFullYear(), target.getMonth(), 0);
        days += lastMonth.getDate();
    }
    if (months < 0) {
        years--;
        months += 12;
    }

    if (years < 0) return setRes('age-result', 'Target date is before DOB');
    setRes('age-result', `${years} Years, ${months} Months, ${days} Days`);
}

function calcPace() {
    let d = getVal('pace-dist');
    const u = document.getElementById('pace-dist-unit').value;
    let h = getVal('pace-h') || 0;
    let m = getVal('pace-m') || 0;
    let s = getVal('pace-s') || 0;

    if (!d || (h === 0 && m === 0 && s === 0)) return setRes('pace-result', 'Enter distance & time');

    const totalSeconds = (h * 3600) + (m * 60) + s;
    const totalHours = totalSeconds / 3600;

    // Pace: seconds per unit
    const secPerUnit = totalSeconds / d;
    let pMin = Math.floor(secPerUnit / 60);
    let pSec = Math.round(secPerUnit % 60).toString().padStart(2, '0');
    
    // Speed: units per hour
    const speed = (d / totalHours).toFixed(2);

    setRes('pace-result', `Pace: <b>${pMin}:${pSec}</b> min/${u} <br><span style="font-size:1rem;color:var(--text-muted);">Speed: ${speed} ${u}/hr</span>`);
}

function calcMacros() {
    const gen = document.getElementById('mac-gender').value;
    const age = getVal('mac-age');
    let w = getVal('mac-weight');
    let h = getVal('mac-height');
    const wUnit = document.getElementById('mac-weight-unit').value;
    const hUnit = document.getElementById('mac-height-unit').value;
    const act = parseFloat(document.getElementById('mac-activity').value);
    const goalStr = document.getElementById('mac-goal').value;
    const diet = document.getElementById('mac-diet').value;

    if (!age || !w || !h) return setRes('mac-result', 'Please enter valid values');

    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54;

    // Mifflin-St Jeor BMR
    let bmr = (10 * w) + (6.25 * h) - (5 * age);
    bmr += gen === 'male' ? 5 : -161;
    
    let tdee = bmr * act;
    
    let targetCals = tdee;
    if (goalStr === 'cut') targetCals -= 500;
    if (goalStr === 'bulk') targetCals += 300;
    
    let pRatio=0, fRatio=0, cRatio=0;
    if (diet === 'balanced') { pRatio = 0.30; fRatio = 0.35; cRatio = 0.35; }
    if (diet === 'lowcarb') { pRatio = 0.40; fRatio = 0.40; cRatio = 0.20; }
    if (diet === 'highprotein') { pRatio = 0.40; fRatio = 0.30; cRatio = 0.30; }

    const protG = Math.round((targetCals * pRatio) / 4);
    const fatG = Math.round((targetCals * fRatio) / 9);
    const carbG = Math.round((targetCals * cRatio) / 4);

    const html = `
        <div style="font-size:1.4rem;"><b>${Math.round(targetCals)}</b> kcal/day</div>
        <div style="font-size:1rem; color:var(--text-muted);">Maintenance: ${Math.round(tdee)} kcal</div>
        <div style="display:flex; justify-content:space-around; margin-top:10px;">
            <div><b>${protG}g</b><br><span style="font-size:0.8rem;">Protein</span></div>
            <div><b>${fatG}g</b><br><span style="font-size:0.8rem;">Fat</span></div>
            <div><b>${carbG}g</b><br><span style="font-size:0.8rem;">Carbs</span></div>
        </div>
    `;
    setRes('mac-result', html);
}

function calcElectricity() {
    const w = getVal('elec-watts');
    const h = getVal('elec-hours');
    const r = getVal('elec-rate');

    if (!w || !h || !r) return setRes('elec-result', 'Enter values');

    const kwhPerDay = (w / 1000) * h;
    const costPerDay = kwhPerDay * r;
    const costPerMonth = costPerDay * 30;
    const costPerYear = costPerDay * 365;

    setRes('elec-result', `
        Daily: <b>${costPerDay.toFixed(2)}</b><br>
        Monthly: <b>${costPerMonth.toFixed(2)}</b><br>
        Yearly: <b>${costPerYear.toFixed(2)}</b>
    `);
}

function calcWater() {
    let w = getVal('water-weight');
    const wUnit = document.getElementById('water-weight-unit').value;
    let exc = getVal('water-exc') || 0;

    if (!w) return setRes('water-result', 'Enter your weight');

    if (wUnit === 'lbs') w = w * 0.453592; // convert lbs to kg

    // Base water: ~33ml per kg
    let baseLiters = w * 0.033;
    
    // Exercise water: ~0.35L per 30 mins
    let excLiters = (exc / 30) * 0.35;

    let totalLiters = baseLiters + excLiters;
    let totalOz = totalLiters * 33.814;
    let cups = totalOz / 8; // approx 8 oz cups

    setRes('water-result', `
        <b>${totalLiters.toFixed(1)}</b> Liters / day<br>
        <span style="font-size:1rem;color:var(--text-muted);">Approx ${Math.round(cups)} cups (8oz) / day</span>
    `);
}

function calcTDEE() {
    const gen = document.getElementById('tdee-gender').value;
    const age = getVal('tdee-age');
    let w = getVal('tdee-weight');
    let h = getVal('tdee-height');
    const wUnit = document.getElementById('tdee-weight-unit').value;
    const hUnit = document.getElementById('tdee-height-unit').value;
    const act = parseFloat(document.getElementById('tdee-activity').value);

    if (!age || !w || !h) return setRes('tdee-result', 'Please enter valid values');

    // Convert to metric if imperial selected
    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54;

    // Mifflin-St Jeor BMR Equation
    let bmr = (10 * w) + (6.25 * h) - (5 * age);
    bmr += gen === 'male' ? 5 : -161;
    
    // Total Daily Energy Expenditure
    let tdee = bmr * act;

    setRes('tdee-result', `
        <b>${Math.round(tdee)}</b> Calories/day<br>
        <span style="font-size:1rem;color:var(--text-muted);">Base Metabolic Rate: ${Math.round(bmr)} Cal</span>
    `);
}

function calcBodyFat() {
    const gen = document.getElementById('bf-gender').value;
    const age = getVal('bf-age');
    let w = getVal('bf-weight');
    let h = getVal('bf-height');
    const wUnit = document.getElementById('bf-weight-unit').value;
    const hUnit = document.getElementById('bf-height-unit').value;

    if (!age || !w || !h) return setRes('bf-result', 'Please enter valid values');

    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54;
    h = h / 100; // to meters

    const bmi = w / (h * h);
    // Adult Body Fat % = (1.20 × BMI) + (0.23 × Age) - (10.8 × Gender) - 5.4
    // where Gender is 1 for men, 0 for women
    const genderValue = gen === 'male' ? 1 : 0;
    
    let bfPercent = (1.20 * bmi) + (0.23 * age) - (10.8 * genderValue) - 5.4;
    
    if (bfPercent < 2) bfPercent = 2; // Essential fat for men is ~2-5%

    let category = "";
    if (gen === 'male') {
        if (bfPercent < 6) category = "Essential fat";
        else if (bfPercent < 14) category = "Athletes";
        else if (bfPercent < 18) category = "Fitness";
        else if (bfPercent < 25) category = "Average";
        else category = "Obese";
    } else {
        if (bfPercent < 14) category = "Essential fat";
        else if (bfPercent < 21) category = "Athletes";
        else if (bfPercent < 25) category = "Fitness";
        else if (bfPercent < 32) category = "Average";
        else category = "Obese";
    }

    setRes('bf-result', `
        <b>${bfPercent.toFixed(1)}%</b> Body Fat<br>
        <span style="font-size:1rem;color:var(--text-muted);">${category}</span>
    `);
}

// ==========================================
// WAVE 3: ADVANCED MATH CALCULATORS
// ==========================================

function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { let t = b; b = a % b; a = t; }
    return a;
}

function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
}

function calcFraction() {
    let n1 = getVal('frac1-n'), d1 = getVal('frac1-d');
    let op = document.getElementById('frac-op').value;
    let n2 = getVal('frac2-n'), d2 = getVal('frac2-d');

    if (isNaN(n1) || isNaN(d1) || isNaN(n2) || isNaN(d2)) return setRes('frac-result', 'Enter valid fraction parts');
    if (d1 === 0 || d2 === 0) return setRes('frac-result', 'Denominator cannot be zero!');

    let resN, resD;
    if (op === '+') { resN = n1 * d2 + n2 * d1; resD = d1 * d2; }
    if (op === '-') { resN = n1 * d2 - n2 * d1; resD = d1 * d2; }
    if (op === '*') { resN = n1 * n2; resD = d1 * d2; }
    if (op === '/') { resN = n1 * d2; resD = d1 * n2; }

    if (resD === 0) return setRes('frac-result', 'Result undefined (div by zero)');

    let common = gcd(resN, resD);
    resN /= common; resD /= common;

    if (resD < 0) { resN = -resN; resD = -resD; } // Fix negative signs

    let out = d1 === d2 && op === '+' ? resN : (resD === 1 ? resN : `${resN} / ${resD}`);
    setRes('frac-result', `<b>${out}</b><br><span style="font-size:1rem;color:var(--text-muted);">${(resN / resD).toFixed(4)} (Decimal)</span>`);
}

function calcFactor() {
    let n = Math.floor(Math.abs(getVal('factor-num')));
    if (isNaN(n) || n === 0) return setRes('factor-result', 'Enter a valid non-zero integer');

    let factors = [];
    for (let i = 1; i <= Math.sqrt(n); i++) {
        if (n % i === 0) {
            factors.push(i);
            if (i !== n / i) factors.push(n / i);
        }
    }
    factors.sort((a, b) => a - b);
    setRes('factor-result', `Factors of ${n}:<br><b>${factors.join(', ')}</b>`);
}

function calcLCMGCD() {
    let a = Math.round(getVal('lg-num1'));
    let b = Math.round(getVal('lg-num2'));
    if (isNaN(a) || isNaN(b) || a === 0 || b === 0) return setRes('lg-result', 'Enter valid non-zero integers');

    let g = gcd(a, b);
    let l = lcm(a, b);
    setRes('lg-result', `<b>GCD:</b> ${g}<br><b>LCM:</b> ${l}`);
}

function calcLog() {
    let b = getVal('log-base');
    let v = getVal('log-val');
    if (isNaN(b) || isNaN(v) || b <= 0 || b === 1 || v <= 0) return setRes('log-result', 'Invalid Base or Value');

    let res = Math.log(v) / Math.log(b);
    setRes('log-result', `log<sub>${b}</sub>(${v}) = <b>${res.toFixed(6)}</b>`);
}

function calcPercent() {
    let p = getVal('pct-p'), n = getVal('pct-n');
    if (isNaN(p) || isNaN(n)) return setRes('pct-result', 'Enter valid values');
    let val = (p / 100) * n;
    setRes('pct-result', `${p}% of ${n} is <br><b>${val}</b>`);
}

function calcStdDev() {
    let valStr = document.getElementById('stddev-vals').value;
    if (!valStr) return setRes('stddev-result', 'Enter comma separated numbers');
    let values = valStr.split(',').map(Number).filter(n => !isNaN(n));
    if (values.length < 2) return setRes('stddev-result', 'Need at least 2 valid numbers');

    let mean = values.reduce((a, b) => a + b, 0) / values.length;
    let variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (values.length - 1); // Sample variance
    let popVariance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length; // Pop variance
    
    setRes('stddev-result', `Mean: ${mean.toFixed(4)}<br>Sample Std Dev: <b>${Math.sqrt(variance).toFixed(4)}</b><br><span style="font-size:1rem;color:var(--text-muted);">Pop Std Dev: ${Math.sqrt(popVariance).toFixed(4)}</span>`);
}

function calcTrig() {
    let ang = getVal('trig-angle');
    let unit = document.getElementById('trig-unit').value;
    if (isNaN(ang)) return setRes('trig-result', 'Enter an angle');

    let rad = unit === 'deg' ? ang * (Math.PI / 180) : ang;
    
    // Fix precision issues for perfect Pi multiples
    let s = Math.sin(rad);
    if(Math.abs(s) < 1e-10) s = 0;
    
    let c = Math.cos(rad);
    if(Math.abs(c) < 1e-10) c = 0;
    
    let t = Math.tan(rad);
    if(Math.abs(c) < 1e-10) t = "Undefined (Infinity)";
    else if(Math.abs(t) < 1e-10) t = 0;
    else t = t.toFixed(5);

    setRes('trig-result', `<b>sin:</b> ${typeof s === 'number'?s.toFixed(5):s} <br><b>cos:</b> ${typeof c === 'number'?c.toFixed(5):c} <br><b>tan:</b> ${t}`);
}

function calcPrimeFact() {
    let n = Math.floor(Math.abs(getVal('pf-num')));
    if (isNaN(n) || n < 2) return setRes('pf-result', 'Enter an integer >= 2');
    let factors = [];
    let d = 2;
    while (n >= 2) {
        if (n % d === 0) {
            factors.push(d);
            n = n / d;
        } else {
            d++;
            if(d * d > n && n >= 2) {
                factors.push(n);
                break;
            }
        }
    }
    
    let counts = {};
    factors.forEach(f => { counts[f] = (counts[f] || 0) + 1; });
    let exps = [];
    for(let f in counts) {
        if (counts[f] > 1) exps.push(`${f}<sup>${counts[f]}</sup>`);
        else exps.push(f);
    }

    setRes('pf-result', `${getVal('pf-num')} = <br><b>${exps.join(' &times; ')}</b>`);
}

// ==========================================
// WAVE 4: SCIENCE CALCULATORS
// ==========================================

function calcDensity() {
    let m = getVal('den-m'), v = getVal('den-v');
    if (isNaN(m) || isNaN(v) || v === 0) return setRes('den-result', 'Enter mass and valid non-zero volume');
    setRes('den-result', `Density: <b>${(m/v).toFixed(4)}</b> kg/m³`);
}

function calcForce() {
    let m = getVal('force-m'), a = getVal('force-a');
    if (isNaN(m) || isNaN(a)) return setRes('force-result', 'Enter mass and acceleration');
    setRes('force-result', `Force: <b>${(m * a).toFixed(2)}</b> Newtons (N)`);
}

function calcGravity() {
    let m1 = getVal('grav-m1'), m2 = getVal('grav-m2'), r = getVal('grav-r');
    if (isNaN(m1) || isNaN(m2) || isNaN(r) || r === 0) return setRes('grav-result', 'Enter valid mass and a non-zero radius');
    const G = 6.67430e-11;
    let force = G * ((m1 * m2) / (r * r));
    setRes('grav-result', `Gravitational Force: <br><b>${force.toExponential(4)}</b> N`);
}

function calcIdealGas() {
    let P = getVal('gas-p'), V = getVal('gas-v'), n = getVal('gas-n'), T = getVal('gas-t');
    const R = 8.314;

    if (isNaN(P) && !isNaN(V) && !isNaN(n) && !isNaN(T)) {
        if(V === 0) return setRes('gas-result', 'Volume cannot be zero');
        document.getElementById('gas-p').value = parseFloat(((n * R * T) / V).toFixed(4));
    } else if (!isNaN(P) && isNaN(V) && !isNaN(n) && !isNaN(T)) {
        if(P === 0) return setRes('gas-result', 'Pressure cannot be zero');
        document.getElementById('gas-v').value = parseFloat(((n * R * T) / P).toFixed(4));
    } else if (!isNaN(P) && !isNaN(V) && isNaN(n) && !isNaN(T)) {
        if(T === 0) return setRes('gas-result', 'Temperature cannot be zero');
        document.getElementById('gas-n').value = parseFloat(((P * V) / (R * T)).toFixed(4));
    } else if (!isNaN(P) && !isNaN(V) && !isNaN(n) && isNaN(T)) {
        if(n === 0) return setRes('gas-result', 'Moles cannot be zero');
        document.getElementById('gas-t').value = parseFloat(((P * V) / (n * R)).toFixed(4));
    } else {
        return setRes('gas-result', 'Leave exactly ONE field empty');
    }
    setRes('gas-result', 'Calculated!');
}

function clearIdealGas() {
    ['gas-p', 'gas-v', 'gas-n', 'gas-t'].forEach(id => document.getElementById(id).value = '');
    setRes('gas-result', '--');
}

function calcSpeed() {
    let v = getVal('spd-v'), d = getVal('spd-d'), t = getVal('spd-t');
    if (isNaN(v) && !isNaN(d) && !isNaN(t)) {
        if (t === 0) return setRes('spd-result', 'Time cannot be zero');
        document.getElementById('spd-v').value = parseFloat((d / t).toFixed(4));
    } else if (!isNaN(v) && isNaN(d) && !isNaN(t)) {
        document.getElementById('spd-d').value = parseFloat((v * t).toFixed(4));
    } else if (!isNaN(v) && !isNaN(d) && isNaN(t)) {
        if (v === 0) return setRes('spd-result', 'Speed cannot be zero');
        document.getElementById('spd-t').value = parseFloat((d / v).toFixed(4));
    } else {
        return setRes('spd-result', 'Leave exactly ONE field empty');
    }
    setRes('spd-result', 'Calculated!');
}

function clearSpeed() {
    ['spd-v', 'spd-d', 'spd-t'].forEach(id => document.getElementById(id).value = '');
    setRes('spd-result', '--');
}

function convertTemp(source) {
    let cInput = document.getElementById('tmp-c');
    let fInput = document.getElementById('tmp-f');
    let kInput = document.getElementById('tmp-k');

    let vC = parseFloat(cInput.value);
    let vF = parseFloat(fInput.value);
    let vK = parseFloat(kInput.value);

    if (source === 'C') {
        if (isNaN(vC)) return clearTemp();
        fInput.value = ((vC * 9/5) + 32).toFixed(2);
        kInput.value = (vC + 273.15).toFixed(2);
    } else if (source === 'F') {
        if (isNaN(vF)) return clearTemp();
        cInput.value = ((vF - 32) * 5/9).toFixed(2);
        kInput.value = (((vF - 32) * 5/9) + 273.15).toFixed(2);
    } else if (source === 'K') {
        if (isNaN(vK)) return clearTemp();
        cInput.value = (vK - 273.15).toFixed(2);
        fInput.value = ((vK - 273.15) * 9/5 + 32).toFixed(2);
    }
}

function clearTemp() {
    document.getElementById('tmp-c').value = '';
    document.getElementById('tmp-f').value = '';
    document.getElementById('tmp-k').value = '';
}

function calcWave() {
    let v = getVal('wav-v'), f = getVal('wav-f'), l = getVal('wav-l');
    
    if (isNaN(v) && !isNaN(f) && !isNaN(l)) {
        document.getElementById('wav-v').value = parseFloat((f * l).toExponential(4));
    } else if (!isNaN(v) && isNaN(f) && !isNaN(l)) {
        if (l === 0) return setRes('wav-result', 'Wavelength cannot be zero');
        document.getElementById('wav-f').value = parseFloat((v / l).toExponential(4));
    } else if (!isNaN(v) && !isNaN(f) && isNaN(l)) {
        if (f === 0) return setRes('wav-result', 'Frequency cannot be zero');
        document.getElementById('wav-l').value = parseFloat((v / f).toExponential(4));
    } else {
        return setRes('wav-result', 'Leave exactly ONE field empty');
    }
    setRes('wav-result', 'Calculated!');
}

function clearWave() {
    ['wav-v', 'wav-f', 'wav-l'].forEach(id => document.getElementById(id).value = '');
    setRes('wav-result', '--');
}

function calcWork() {
    let f = getVal('wk-f'), d = getVal('wk-d'), t = getVal('wk-t');
    if (isNaN(f) || isNaN(d)) return setRes('wk-result', 'Enter Force and Distance');
    
    let work = f * d;
    let html = `Work (Energy): <b>${work.toFixed(2)}</b> Joules (J)`;
    
    if (!isNaN(t) && t !== 0) {
        let power = work / t;
        html += `<br><span style="font-size:1rem;color:var(--text-muted);">Power: <b>${power.toFixed(2)}</b> Watts (W)</span>`;
    }
    
    setRes('wk-result', html);
}
