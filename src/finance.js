export function calcSIP() {
    const p = window.getVal('sip-amount'); const i = window.getVal('sip-rate') / 100 / 12; const n = window.getVal('sip-years') * 12;
    if (!p || !i || !n) return window.setRes('sip-result', 'Please enter valid values');
    const m = p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    window.setRes('sip-result', `Expected Amount:<br>₹${Math.round(m).toLocaleString()}`);
}

export function calcGST(type) {
    const amt = window.getVal('gst-amount'); const rate = window.getVal('gst-rate');
    if (!amt || !rate) return window.setRes('gst-result', 'Please enter valid values');
    if (type === 'add') {
        const gst = amt * (rate / 100);
        window.setRes('gst-result', `Total: ${amt + gst} <br><span style="font-size:1rem;color:var(--text-muted);">GST: ${gst}</span>`);
    } else {
        const preGst = amt / (1 + (rate / 100));
        window.setRes('gst-result', `Original: ${preGst.toFixed(2)} <br><span style="font-size:1rem;color:var(--text-muted);">GST Removed: ${(amt - preGst).toFixed(2)}</span>`);
    }
}

export function calcDiscount() {
    const p = window.getVal('disc-price'), d = window.getVal('disc-percent');
    if (!p || !d) return window.setRes('disc-result', 'Enter values');
    const save = p * (d / 100);
    window.setRes('disc-result', `Final: ${p - save} <br><span style="font-size:1rem;color:var(--text-muted);">Saved: ${save}</span>`);
}

export function calcSalesTax() {
    const p = window.getVal('tax-price');
    const r = window.getVal('tax-rate');
    if (isNaN(p) || isNaN(r)) return window.setRes('tax-result', 'Enter valid values');
    const tax = p * (r / 100);
    const total = p + tax;
    window.setRes('tax-result', `Total: $${total.toFixed(2)}<br><span style="font-size:1rem;color:var(--text-muted);">Tax Amount: $${tax.toFixed(2)}</span>`);
}

export function calcTip() {
    const bill = window.getVal('tip-amount');
    const tipPercent = window.getVal('tip-rate');
    const split = window.getVal('tip-split') || 1;
    
    if (isNaN(bill) || isNaN(tipPercent)) return window.setRes('tip-result', 'Enter bill and tip %');
    
    const tipAmount = bill * (tipPercent / 100);
    const total = bill + tipAmount;
    const perPerson = total / split;
    const tipPerPerson = tipAmount / split;
    
    window.setRes('tip-result', `
        Total Bill: $${total.toFixed(2)}<br>
        <span style="font-size:1rem;color:var(--text-muted);">Total Tip: $${tipAmount.toFixed(2)}</span><br>
        <div style="margin-top:10px;">Per Person: <b>$${perPerson.toFixed(2)}</b></div>
    `);
}

export function calcInflation() {
    const amount = window.getVal('inf-amount');
    const rate = window.getVal('inf-rate');
    const years = window.getVal('inf-years');
    
    if (isNaN(amount) || isNaN(rate) || isNaN(years)) return window.setRes('inf-result', 'Enter valid values');
    
    // Future Value = Present Value * (1 + rate/100)^years
    const futureValue = amount * Math.pow(1 + (rate / 100), years);
    const difference = futureValue - amount;
    
    window.setRes('inf-result', `
        Future Value: <b>$${futureValue.toFixed(2)}</b><br>
        <span style="font-size:1rem;color:var(--text-muted);">Difference: $${difference.toFixed(2)}</span>
    `);
}

export function calcSalary() {
    const annualEl = document.getElementById('sal-annual');
    const hourlyEl = document.getElementById('sal-hourly');
    const hours = window.getVal('sal-hours') || 40;
    
    const annual = parseFloat(annualEl.value);
    const hourly = parseFloat(hourlyEl.value);
    
    if (!isNaN(annual) && isNaN(hourly)) {
        const hRate = annual / (hours * 52);
        hourlyEl.value = hRate.toFixed(2);
        window.setRes('sal-result', `Calculated Hourly: $${hRate.toFixed(2)}/hr`);
    } else if (isNaN(annual) && !isNaN(hourly)) {
        const aRate = hourly * (hours * 52);
        annualEl.value = aRate.toFixed(2);
        window.setRes('sal-result', `Calculated Salary: $${aRate.toFixed(2)}/year`);
    } else {
        window.setRes('sal-result', 'Please fill exactly ONE of Salary or Hourly');
    }
}

export function clearSalary() {
    document.getElementById('sal-annual').value = '';
    document.getElementById('sal-hourly').value = '';
    document.getElementById('sal-hours').value = '40';
    window.setRes('sal-result', '--');
}

export function calcROI() {
    const invested = window.getVal('roi-invested');
    const returned = window.getVal('roi-returned');
    
    if (isNaN(invested) || isNaN(returned)) return window.setRes('roi-result', 'Enter both values');
    if (invested === 0) return window.setRes('roi-result', 'Invested amount cannot be 0');
    
    const profit = returned - invested;
    const roiPercentage = (profit / invested) * 100;
    
    window.setRes('roi-result', `
        ROI: <b>${roiPercentage.toFixed(2)}%</b><br>
        <span style="font-size:1rem;color:var(--text-muted);">Net Profit: $${profit.toFixed(2)}</span>
    `);
}
