export function calcBMI() {
    let w = window.getVal('bmi-weight');
    let h = window.getVal('bmi-height');
    const wUnit = document.getElementById('bmi-weight-unit').value;
    const hUnit = document.getElementById('bmi-height-unit').value;

    if (!w || !h) return window.setRes('bmi-result', 'Please enter valid values');

    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54; 
    h = h / 100; 

    const bmi = (w / (h * h)).toFixed(1);
    let cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal weight" : bmi < 30 ? "Overweight" : "Obese";
    window.setRes('bmi-result', `${bmi} <br><span style="font-size:1rem;color:var(--text-muted);">${cat}</span>`);
}

export function calcBMR() {
    const gen = document.getElementById('bmr-gender').value; const age = window.getVal('bmr-age'); const w = window.getVal('bmr-weight'); const h = window.getVal('bmr-height');
    if (!age || !w || !h) return window.setRes('bmr-result', 'Please enter valid values');
    let bmr = (10 * w) + (6.25 * h) - (5 * age);
    bmr += gen === 'male' ? 5 : -161;
    window.setRes('bmr-result', `${Math.round(bmr)} Calories/day`);
}

export function calcSleep() {
    const w = document.getElementById('sleep-wake').value;
    if (!w) return window.setRes('sleep-result', 'Select a wakeup time');
    const [h, m] = w.split(':').map(Number);
    let date = new Date(); date.setHours(h, m, 0);
    let times = [];
    for (let i = 6; i >= 3; i--) {
        let bedTime = new Date(date.getTime() - (i * 90 + 15) * 60000);
        times.push(bedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
    window.setRes('sleep-result', `Optimal bedtimes:<br><b>${times.join('</b> OR <b>')}</b>`);
}

export let bpmTaps = [];
export function attachBPM() {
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
            window.setRes('bpm-result', `${bpm} BPM`);
        } else {
            window.setRes('bpm-result', `Keep tapping...`);
        }
    });
}

export function resetBPM() { bpmTaps = []; window.setRes('bpm-result', '0 BPM'); }

export function calcMacros() {
    const gen = document.getElementById('mac-gender').value;
    const age = window.getVal('mac-age');
    let w = window.getVal('mac-weight');
    let h = window.getVal('mac-height');
    const wUnit = document.getElementById('mac-weight-unit').value;
    const hUnit = document.getElementById('mac-height-unit').value;
    const act = parseFloat(document.getElementById('mac-activity').value);
    const goalStr = document.getElementById('mac-goal').value;
    const diet = document.getElementById('mac-diet').value;

    if (!age || !w || !h) return window.setRes('mac-result', 'Please enter valid values');

    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54;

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
    window.setRes('mac-result', html);
}

export function calcWater() {
    let w = window.getVal('water-weight');
    const wUnit = document.getElementById('water-weight-unit').value;
    let exc = window.getVal('water-exc') || 0;

    if (!w) return window.setRes('water-result', 'Enter your weight');

    if (wUnit === 'lbs') w = w * 0.453592;

    let baseLiters = w * 0.033;
    let excLiters = (exc / 30) * 0.35;

    let totalLiters = baseLiters + excLiters;
    let totalOz = totalLiters * 33.814;
    let cups = totalOz / 8;

    window.setRes('water-result', `
        <b>${totalLiters.toFixed(1)}</b> Liters / day<br>
        <span style="font-size:1rem;color:var(--text-muted);">Approx ${Math.round(cups)} cups (8oz) / day</span>
    `);
}

export function calcTDEE() {
    const gen = document.getElementById('tdee-gender').value;
    const age = window.getVal('tdee-age');
    let w = window.getVal('tdee-weight');
    let h = window.getVal('tdee-height');
    const wUnit = document.getElementById('tdee-weight-unit').value;
    const hUnit = document.getElementById('tdee-height-unit').value;
    const act = parseFloat(document.getElementById('tdee-activity').value);

    if (!age || !w || !h) return window.setRes('tdee-result', 'Please enter valid values');

    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54;

    let bmr = (10 * w) + (6.25 * h) - (5 * age);
    bmr += gen === 'male' ? 5 : -161;
    let tdee = bmr * act;

    window.setRes('tdee-result', `
        <b>${Math.round(tdee)}</b> Calories/day<br>
        <span style="font-size:1rem;color:var(--text-muted);">Base Metabolic Rate: ${Math.round(bmr)} Cal</span>
    `);
}

export function calcBodyFat() {
    const gen = document.getElementById('bf-gender').value;
    const age = window.getVal('bf-age');
    let w = window.getVal('bf-weight');
    let h = window.getVal('bf-height');
    const wUnit = document.getElementById('bf-weight-unit').value;
    const hUnit = document.getElementById('bf-height-unit').value;

    if (!age || !w || !h) return window.setRes('bf-result', 'Please enter valid values');

    if (wUnit === 'lbs') w = w * 0.453592;
    if (hUnit === 'in') h = h * 2.54;
    h = h / 100; 

    const bmi = w / (h * h);
    const genderValue = gen === 'male' ? 1 : 0;
    
    let bfPercent = (1.20 * bmi) + (0.23 * age) - (10.8 * genderValue) - 5.4;
    
    if (bfPercent < 2) bfPercent = 2; 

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

    window.setRes('bf-result', `
        <b>${bfPercent.toFixed(1)}%</b> Body Fat<br>
        <span style="font-size:1rem;color:var(--text-muted);">${category}</span>
    `);
}
