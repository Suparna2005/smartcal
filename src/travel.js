export function calcPace() {
    let d = window.getVal('pace-dist');
    const u = document.getElementById('pace-dist-unit').value;
    let h = window.getVal('pace-h') || 0;
    let m = window.getVal('pace-m') || 0;
    let s = window.getVal('pace-s') || 0;

    if (!d || (h === 0 && m === 0 && s === 0)) return window.setRes('pace-result', 'Enter distance & time');

    const totalSeconds = (h * 3600) + (m * 60) + s;
    const totalHours = totalSeconds / 3600;

    const secPerUnit = totalSeconds / d;
    let pMin = Math.floor(secPerUnit / 60);
    let pSec = Math.round(secPerUnit % 60).toString().padStart(2, '0');
    
    const speed = (d / totalHours).toFixed(2);
    window.setRes('pace-result', `Pace: <b>${pMin}:${pSec}</b> min/${u} <br><span style="font-size:1rem;color:var(--text-muted);">Speed: ${speed} ${u}/hr</span>`);
}

export function calcFuel() {
    const d = window.getVal('fuel-dist'), e = window.getVal('fuel-eff'), p = window.getVal('fuel-price');
    if (!d || !e || !p) return window.setRes('fuel-result', 'Enter values');
    const liters = d / e; const cost = liters * p;
    window.setRes('fuel-result', `Cost: ${cost.toFixed(2)} <br><span style="font-size:1rem;color:var(--text-muted);">Fuel: ${liters.toFixed(2)} L</span>`);
}

export function calcAutoLoan() {
    const P = window.getVal('auto-price') - window.getVal('auto-down');
    const r = window.getVal('auto-rate') / 100 / 12;
    const n = window.getVal('auto-term');
    
    if (isNaN(P) || isNaN(r) || isNaN(n)) return window.setRes('auto-result', 'Enter valid loan values');
    
    if (r === 0) {
        window.setRes('auto-result', `EMI: <b>$${(P/n).toFixed(2)}</b> / month`);
        return;
    }

    const emi = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    
    window.setRes('auto-result', `EMI: <b>$${emi.toFixed(2)}</b> / month<br><span style="font-size:1rem;color:var(--text-muted);">Total Paid: $${total.toFixed(2)}</span>`);
}

export function calcBaggage() {
    let checked = window.getVal('bag-count') || 0;
    let over = window.getVal('bag-over') || 0;
    let cost = 0;
    
    if (checked > 0) cost += 30; // 1st bag
    if (checked > 1) cost += 40; // 2nd bag
    if (checked > 2) cost += (checked - 2) * 150; // extra bags 
    
    cost += over * 100; // $100 per overweight bag assumption

    window.setRes('bag-result', `Estimated Airline Fee: <b>$${cost}</b>`);
}

export function calcCurrency() {
    const amt = window.getVal('curr-amount');
    const from = document.getElementById('curr-from').value;
    const to = document.getElementById('curr-to').value;
    
    if (isNaN(amt)) return window.setRes('curr-result', 'Enter an amount');

    // MOCK rates against 1 USD base
    const rates = {
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.79,
        INR: 83.50
    };

    const inUSD = amt / rates[from];
    const converted = inUSD * rates[to];

    window.setRes('curr-result', `<b>${amt} ${from}</b> =<br> <b>${converted.toFixed(2)} ${to}</b>`);
}

export function calcCarbon() {
    const hrs = window.getVal('carbon-hrs');
    const multiplier = parseFloat(document.getElementById('carbon-class').value);
    
    if (isNaN(hrs)) return window.setRes('carbon-result', 'Enter flight hours');
    
    // Roughly 90kg of CO2 per hour in Economy
    const co2 = hrs * 90 * multiplier;
    
    window.setRes('carbon-result', `Carbon Footprint:<br><b>${co2.toFixed(1)} kg CO₂</b>`);
}

export function calcFuelEff(triggeredBy) {
    const mpgEl = document.getElementById('fe-mpg');
    const lpEl = document.getElementById('fe-lp');
    
    if (triggeredBy === 'mpg') {
        const mpg = parseFloat(mpgEl.value);
        if (isNaN(mpg) || mpg === 0) return lpEl.value = '';
        lpEl.value = (235.215 / mpg).toFixed(2);
    } else {
        const lp = parseFloat(lpEl.value);
        if (isNaN(lp) || lp === 0) return mpgEl.value = '';
        mpgEl.value = (235.215 / lp).toFixed(2);
    }
}

export function clearFuelEff() {
    document.getElementById('fe-mpg').value = '';
    document.getElementById('fe-lp').value = '';
}

export function calcRoadTrip() {
    const dist = window.getVal('rt-dist');
    const eff = window.getVal('rt-eff');
    const price = window.getVal('rt-price');
    const hotel = window.getVal('rt-hotel') || 0;
    const people = window.getVal('rt-people') || 1;
    
    if (isNaN(dist) || isNaN(eff) || isNaN(price)) return window.setRes('rt-result', 'Enter distance, efficiency, and fuel price');
    
    const fuelCost = (dist / eff) * price;
    const total = fuelCost + hotel;
    const perPerson = total / people;
    
    window.setRes('rt-result', `Total Gas: $${fuelCost.toFixed(2)}<br>Grand Total: $${total.toFixed(2)}<br><span style="font-size:1rem;color:var(--text-muted);">Per Person: <b>$${perPerson.toFixed(2)}</b></span>`);
}

export function calcTimeZone() {
    const timeVal = document.getElementById('tz-time').value;
    let offset = window.getVal('tz-offset');
    
    if (!timeVal || isNaN(offset)) return window.setRes('tz-result', 'Enter valid time and offset');
    
    const [h, m] = timeVal.split(':').map(Number);
    
    let date = new Date(2000, 0, 1, h, m);
    date.setHours(date.getHours() + offset);
    
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    window.setRes('tz-result', `Converted Time:<br><b>${timeStr}</b>`);
}

export function calcETA() {
    const depVal = document.getElementById('eta-dep').value;
    const hrs = window.getVal('eta-hrs') || 0;
    const mins = window.getVal('eta-mins') || 0;
    
    if (!depVal || (hrs === 0 && mins === 0)) return window.setRes('eta-result', 'Enter departure time and duration');
    
    const [h, m] = depVal.split(':').map(Number);
    let date = new Date(2000, 0, 1, h, m);
    
    date.setHours(date.getHours() + hrs);
    date.setMinutes(date.getMinutes() + mins);
    
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    window.setRes('eta-result', `ETA Arrival Time:<br><b>${timeStr}</b>`);
}
