export function calcDensity() {
    let m = window.getVal('den-m'), v = window.getVal('den-v');
    if (isNaN(m) || isNaN(v) || v === 0) return window.setRes('den-result', 'Enter mass and valid non-zero volume');
    window.setRes('den-result', `Density: <b>${(m/v).toFixed(4)}</b> kg/m³`);
}

export function calcForce() {
    let m = window.getVal('force-m'), a = window.getVal('force-a');
    if (isNaN(m) || isNaN(a)) return window.setRes('force-result', 'Enter mass and acceleration');
    window.setRes('force-result', `Force: <b>${(m * a).toFixed(2)}</b> Newtons (N)`);
}

export function calcGravity() {
    let m1 = window.getVal('grav-m1'), m2 = window.getVal('grav-m2'), r = window.getVal('grav-r');
    if (isNaN(m1) || isNaN(m2) || isNaN(r) || r === 0) return window.setRes('grav-result', 'Enter valid mass and a non-zero radius');
    const G = 6.67430e-11;
    let force = G * ((m1 * m2) / (r * r));
    window.setRes('grav-result', `Gravitational Force: <br><b>${force.toExponential(4)}</b> N`);
}

export function calcIdealGas() {
    let P = window.getVal('gas-p'), V = window.getVal('gas-v'), n = window.getVal('gas-n'), T = window.getVal('gas-t');
    const R = 8.314;

    if (isNaN(P) && !isNaN(V) && !isNaN(n) && !isNaN(T)) {
        if(V === 0) return window.setRes('gas-result', 'Volume cannot be zero');
        document.getElementById('gas-p').value = parseFloat(((n * R * T) / V).toFixed(4));
    } else if (!isNaN(P) && isNaN(V) && !isNaN(n) && !isNaN(T)) {
        if(P === 0) return window.setRes('gas-result', 'Pressure cannot be zero');
        document.getElementById('gas-v').value = parseFloat(((n * R * T) / P).toFixed(4));
    } else if (!isNaN(P) && !isNaN(V) && isNaN(n) && !isNaN(T)) {
        if(T === 0) return window.setRes('gas-result', 'Temperature cannot be zero');
        document.getElementById('gas-n').value = parseFloat(((P * V) / (R * T)).toFixed(4));
    } else if (!isNaN(P) && !isNaN(V) && !isNaN(n) && isNaN(T)) {
        if(n === 0) return window.setRes('gas-result', 'Moles cannot be zero');
        document.getElementById('gas-t').value = parseFloat(((P * V) / (n * R)).toFixed(4));
    } else {
        return window.setRes('gas-result', 'Leave exactly ONE field empty');
    }
    window.setRes('gas-result', 'Calculated!');
}

export function clearIdealGas() {
    ['gas-p', 'gas-v', 'gas-n', 'gas-t'].forEach(id => document.getElementById(id).value = '');
    window.setRes('gas-result', '--');
}

export function calcSpeed() {
    let v = window.getVal('spd-v'), d = window.getVal('spd-d'), t = window.getVal('spd-t');
    if (isNaN(v) && !isNaN(d) && !isNaN(t)) {
        if (t === 0) return window.setRes('spd-result', 'Time cannot be zero');
        document.getElementById('spd-v').value = parseFloat((d / t).toFixed(4));
    } else if (!isNaN(v) && isNaN(d) && !isNaN(t)) {
        document.getElementById('spd-d').value = parseFloat((v * t).toFixed(4));
    } else if (!isNaN(v) && !isNaN(d) && isNaN(t)) {
        if (v === 0) return window.setRes('spd-result', 'Speed cannot be zero');
        document.getElementById('spd-t').value = parseFloat((d / v).toFixed(4));
    } else {
        return window.setRes('spd-result', 'Leave exactly ONE field empty');
    }
    window.setRes('spd-result', 'Calculated!');
}

export function clearSpeed() {
    ['spd-v', 'spd-d', 'spd-t'].forEach(id => document.getElementById(id).value = '');
    window.setRes('spd-result', '--');
}

export function convertTemp(source) {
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

export function clearTemp() {
    document.getElementById('tmp-c').value = '';
    document.getElementById('tmp-f').value = '';
    document.getElementById('tmp-k').value = '';
}

export function calcWave() {
    let v = window.getVal('wav-v'), f = window.getVal('wav-f'), l = window.getVal('wav-l');
    
    if (isNaN(v) && !isNaN(f) && !isNaN(l)) {
        document.getElementById('wav-v').value = parseFloat((f * l).toExponential(4));
    } else if (!isNaN(v) && isNaN(f) && !isNaN(l)) {
        if (l === 0) return window.setRes('wav-result', 'Wavelength cannot be zero');
        document.getElementById('wav-f').value = parseFloat((v / l).toExponential(4));
    } else if (!isNaN(v) && !isNaN(f) && isNaN(l)) {
        if (f === 0) return window.setRes('wav-result', 'Frequency cannot be zero');
        document.getElementById('wav-l').value = parseFloat((v / f).toExponential(4));
    } else {
        return window.setRes('wav-result', 'Leave exactly ONE field empty');
    }
    window.setRes('wav-result', 'Calculated!');
}

export function clearWave() {
    ['wav-v', 'wav-f', 'wav-l'].forEach(id => document.getElementById(id).value = '');
    window.setRes('wav-result', '--');
}

export function calcWork() {
    let f = window.getVal('wk-f'), d = window.getVal('wk-d'), t = window.getVal('wk-t');
    if (isNaN(f) || isNaN(d)) return window.setRes('wk-result', 'Enter Force and Distance');
    
    let work = f * d;
    let html = `Work (Energy): <b>${work.toFixed(2)}</b> Joules (J)`;
    
    if (!isNaN(t) && t !== 0) {
        let power = work / t;
        html += `<br><span style="font-size:1rem;color:var(--text-muted);">Power: <b>${power.toFixed(2)}</b> Watts (W)</span>`;
    }
    
    window.setRes('wk-result', html);
}

export function calcOhm() {
    let v = window.getVal('ohm-v'), i = window.getVal('ohm-i'), r = window.getVal('ohm-r');
    if (!isNaN(v) && !isNaN(i) && isNaN(r)) document.getElementById('ohm-r').value = v / i;
    else if (!isNaN(v) && !isNaN(r) && isNaN(i)) document.getElementById('ohm-i').value = v / r;
    else if (!isNaN(i) && !isNaN(r) && isNaN(v)) document.getElementById('ohm-v').value = i * r;
    window.setRes('ohm-result', 'Calculated!');
}
export function clearOhm() {
    ['ohm-v', 'ohm-i', 'ohm-r'].forEach(id => document.getElementById(id).value = '');
    window.setRes('ohm-result', '--');
}

export function calcElectricity() {
    const w = window.getVal('elec-watts');
    const h = window.getVal('elec-hours');
    const r = window.getVal('elec-rate');

    if (!w || !h || !r) return window.setRes('elec-result', 'Enter values');

    const kwhPerDay = (w / 1000) * h;
    const costPerDay = kwhPerDay * r;
    const costPerMonth = costPerDay * 30;
    const costPerYear = costPerDay * 365;

    window.setRes('elec-result', `
        Daily: <b>${costPerDay.toFixed(2)}</b><br>
        Monthly: <b>${costPerMonth.toFixed(2)}</b><br>
        Yearly: <b>${costPerYear.toFixed(2)}</b>
    `);
}
