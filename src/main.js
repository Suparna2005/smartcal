import * as utils from './utils.js';
import * as ui from './ui.js';
import * as math from './math.js';
import * as finance from './finance.js';
import * as health from './health.js';
import * as science from './science.js';
import * as travel from './travel.js';

// Expose utils
window.getVal = utils.getVal;
window.setRes = utils.setRes;

// Expose math logic
window.calcQuad = math.calcQuad;
window.calcAge = math.calcAge;
window.calcFraction = math.calcFraction;
window.calcFactor = math.calcFactor;
window.calcLCMGCD = math.calcLCMGCD;
window.calcLog = math.calcLog;
window.calcPercent = math.calcPercent;
window.calcStdDev = math.calcStdDev;
window.calcTrig = math.calcTrig;
window.calcPrimeFact = math.calcPrimeFact;

// Expose finance
window.calcSIP = finance.calcSIP;
window.calcGST = finance.calcGST;
window.calcDiscount = finance.calcDiscount;
window.calcSalesTax = finance.calcSalesTax;
window.calcTip = finance.calcTip;
window.calcInflation = finance.calcInflation;
window.calcSalary = finance.calcSalary;
window.clearSalary = finance.clearSalary;
window.calcROI = finance.calcROI;

// Expose health
window.calcBMI = health.calcBMI;
window.calcBMR = health.calcBMR;
window.calcSleep = health.calcSleep;
window.resetBPM = health.resetBPM;
window.calcMacros = health.calcMacros;
window.calcWater = health.calcWater;
window.calcTDEE = health.calcTDEE;
window.calcBodyFat = health.calcBodyFat;

// Expose science
window.calcDensity = science.calcDensity;
window.calcForce = science.calcForce;
window.calcGravity = science.calcGravity;
window.calcIdealGas = science.calcIdealGas;
window.clearIdealGas = science.clearIdealGas;
window.calcSpeed = science.calcSpeed;
window.clearSpeed = science.clearSpeed;
window.convertTemp = science.convertTemp;
window.clearTemp = science.clearTemp;
window.calcWave = science.calcWave;
window.clearWave = science.clearWave;
window.calcWork = science.calcWork;
window.calcOhm = science.calcOhm;
window.clearOhm = science.clearOhm;
window.calcElectricity = science.calcElectricity;

// Expose travel
window.calcPace = travel.calcPace;
window.calcFuel = travel.calcFuel;
window.calcAutoLoan = travel.calcAutoLoan;
window.calcBaggage = travel.calcBaggage;
window.calcCurrency = travel.calcCurrency;
window.calcCarbon = travel.calcCarbon;
window.calcFuelEff = travel.calcFuelEff;
window.clearFuelEff = travel.clearFuelEff;
window.calcRoadTrip = travel.calcRoadTrip;
window.calcTimeZone = travel.calcTimeZone;
window.calcETA = travel.calcETA;

document.addEventListener("DOMContentLoaded", () => {
    // Inject service worker from here as well since we removed it from index.html
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => { });
    }

    // Initialize UI
    ui.initUI();
    ui.initStandardCalc();
    health.attachBPM();
});
