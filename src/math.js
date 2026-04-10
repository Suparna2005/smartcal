// Math logic

export function calcQuad() {
    const a = window.getVal('quad-a'), b = window.getVal('quad-b'), c = window.getVal('quad-c');
    if (isNaN(a) || isNaN(b) || isNaN(c)) return window.setRes('quad-result', 'Enter a, b, and c');
    const d = (b * b) - (4 * a * c);
    if (d < 0) return window.setRes('quad-result', 'Complex Roots');
    const r1 = (-b + Math.sqrt(d)) / (2 * a); const r2 = (-b - Math.sqrt(d)) / (2 * a);
    window.setRes('quad-result', `x = ${r1.toFixed(2)}, x = ${r2.toFixed(2)}`);
}

export function calcAge() {
    const dob = new Date(document.getElementById('age-dob').value);
    const target = new Date(document.getElementById('age-target').value || new Date());
    if (isNaN(dob.getTime())) return window.setRes('age-result', 'Enter Date of Birth');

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

    if (years < 0) return window.setRes('age-result', 'Target date is before DOB');
    window.setRes('age-result', `${years} Years, ${months} Months, ${days} Days`);
}

export function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { let t = b; b = a % b; a = t; }
    return a;
}

export function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
}

export function calcFraction() {
    let n1 = window.getVal('frac1-n'), d1 = window.getVal('frac1-d');
    let op = document.getElementById('frac-op').value;
    let n2 = window.getVal('frac2-n'), d2 = window.getVal('frac2-d');

    if (isNaN(n1) || isNaN(d1) || isNaN(n2) || isNaN(d2)) return window.setRes('frac-result', 'Enter valid fraction parts');
    if (d1 === 0 || d2 === 0) return window.setRes('frac-result', 'Denominator cannot be zero!');

    let resN, resD;
    if (op === '+') { resN = n1 * d2 + n2 * d1; resD = d1 * d2; }
    if (op === '-') { resN = n1 * d2 - n2 * d1; resD = d1 * d2; }
    if (op === '*') { resN = n1 * n2; resD = d1 * d2; }
    if (op === '/') { resN = n1 * d2; resD = d1 * n2; }

    if (resD === 0) return window.setRes('frac-result', 'Result undefined (div by zero)');

    let common = gcd(resN, resD);
    resN /= common; resD /= common;

    if (resD < 0) { resN = -resN; resD = -resD; } 

    let out = d1 === d2 && op === '+' ? resN : (resD === 1 ? resN : `${resN} / ${resD}`);
    window.setRes('frac-result', `<b>${out}</b><br><span style="font-size:1rem;color:var(--text-muted);">${(resN / resD).toFixed(4)} (Decimal)</span>`);
}

export function calcFactor() {
    let n = Math.floor(Math.abs(window.getVal('factor-num')));
    if (isNaN(n) || n === 0) return window.setRes('factor-result', 'Enter a valid non-zero integer');

    let factors = [];
    for (let i = 1; i <= Math.sqrt(n); i++) {
        if (n % i === 0) {
            factors.push(i);
            if (i !== n / i) factors.push(n / i);
        }
    }
    factors.sort((a, b) => a - b);
    window.setRes('factor-result', `Factors of ${n}:<br><b>${factors.join(', ')}</b>`);
}

export function calcLCMGCD() {
    let a = Math.round(window.getVal('lg-num1'));
    let b = Math.round(window.getVal('lg-num2'));
    if (isNaN(a) || isNaN(b) || a === 0 || b === 0) return window.setRes('lg-result', 'Enter valid non-zero integers');

    let g = gcd(a, b);
    let l = lcm(a, b);
    window.setRes('lg-result', `<b>GCD:</b> ${g}<br><b>LCM:</b> ${l}`);
}

export function calcLog() {
    let b = window.getVal('log-base');
    let v = window.getVal('log-val');
    if (isNaN(b) || isNaN(v) || b <= 0 || b === 1 || v <= 0) return window.setRes('log-result', 'Invalid Base or Value');

    let res = Math.log(v) / Math.log(b);
    window.setRes('log-result', `log<sub>${b}</sub>(${v}) = <b>${res.toFixed(6)}</b>`);
}

export function calcPercent() {
    let p = window.getVal('pct-p'), n = window.getVal('pct-n');
    if (isNaN(p) || isNaN(n)) return window.setRes('pct-result', 'Enter valid values');
    let val = (p / 100) * n;
    window.setRes('pct-result', `${p}% of ${n} is <br><b>${val}</b>`);
}

export function calcStdDev() {
    let valStr = document.getElementById('stddev-vals').value;
    if (!valStr) return window.setRes('stddev-result', 'Enter comma separated numbers');
    let values = valStr.split(',').map(Number).filter(n => !isNaN(n));
    if (values.length < 2) return window.setRes('stddev-result', 'Need at least 2 valid numbers');

    let mean = values.reduce((a, b) => a + b, 0) / values.length;
    let variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (values.length - 1); // Sample variance
    let popVariance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length; // Pop variance
    
    window.setRes('stddev-result', `Mean: ${mean.toFixed(4)}<br>Sample Std Dev: <b>${Math.sqrt(variance).toFixed(4)}</b><br><span style="font-size:1rem;color:var(--text-muted);">Pop Std Dev: ${Math.sqrt(popVariance).toFixed(4)}</span>`);
}

export function calcTrig() {
    let ang = window.getVal('trig-angle');
    let unit = document.getElementById('trig-unit').value;
    if (isNaN(ang)) return window.setRes('trig-result', 'Enter an angle');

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

    window.setRes('trig-result', `<b>sin:</b> ${typeof s === 'number'?s.toFixed(5):s} <br><b>cos:</b> ${typeof c === 'number'?c.toFixed(5):c} <br><b>tan:</b> ${t}`);
}

export function calcPrimeFact() {
    let n = Math.floor(Math.abs(window.getVal('pf-num')));
    if (isNaN(n) || n < 2) return window.setRes('pf-result', 'Enter an integer >= 2');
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

    window.setRes('pf-result', `${window.getVal('pf-num')} = <br><b>${exps.join(' &times; ')}</b>`);
}
