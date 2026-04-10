export const getVal = (id) => parseFloat(document.getElementById(id).value);
export const setRes = (id, html) => { document.getElementById(id).innerHTML = html; };
window.getVal = getVal;
window.setRes = setRes;
