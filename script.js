const picker = document.getElementById("colorPicker");
const preview = document.getElementById("preview");

const hexEl = document.getElementById("hex");
const rgbEl = document.getElementById("rgb");
const hslEl = document.getElementById("hsl");
const contrastEl = document.getElementById("contrast");
const cssCode = document.getElementById("cssCode");

let history = JSON.parse(localStorage.getItem("colors")) || [];

// Update UI
function update(color){

    preview.style.background = color;
    hexEl.textContent = color;

    let rgb = hexToRgb(color);
    let hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    rgbEl.textContent = `rgb(${rgb.r},${rgb.g},${rgb.b})`;
    hslEl.textContent = `hsl(${hsl.h},${hsl.s}%,${hsl.l}%)`;

    cssCode.textContent = `background-color: ${color};`;

    contrastEl.textContent = getContrast(rgb);

    save(color);
    renderHistory();
}

// HEX → RGB
function hexToRgb(hex){

    let r = parseInt(hex.slice(1,3),16);
    let g = parseInt(hex.slice(3,5),16);
    let b = parseInt(hex.slice(5,7),16);

    return {r,g,b};
}

// RGB → HSL
function rgbToHsl(r,g,b){

    r/=255; g/=255; b/=255;

    let max = Math.max(r,g,b),
        min = Math.min(r,g,b);

    let h,s,l = (max+min)/2;

    if(max === min){
        h = s = 0;
    }else{
        let d = max-min;
        s = l>0.5 ? d/(2-max-min) : d/(max+min);

        switch(max){
            case r: h=(g-b)/d+(g<b?6:0); break;
            case g: h=(b-r)/d+2; break;
            case b: h=(r-g)/d+4; break;
        }

        h/=6;
    }

    return {
        h:Math.round(h*360),
        s:Math.round(s*100),
        l:Math.round(l*100)
    };
}

// Contrast
function getContrast(rgb){
    let brightness = (rgb.r*299 + rgb.g*587 + rgb.b*114)/1000;
    return brightness > 128 ? "Black" : "White";
}

// Save history
function save(color){

    history.unshift(color);
    history = [...new Set(history)].slice(0,10);

    localStorage.setItem("colors", JSON.stringify(history));
}

// Render history
function renderHistory(){

    const box = document.getElementById("history");
    box.innerHTML = "";

    history.forEach(c => {

        let div = document.createElement("div");
        div.className = "card";
        div.style.background = c;

        div.onclick = () => {
            picker.value = c;
            update(c);
        };

        box.appendChild(div);

    });

}

// Copy helper
async function copy(text){
    await navigator.clipboard.writeText(text);
    toast("Copied!");
}

// Toast
function toast(msg){
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.style.display = "block";

    setTimeout(()=>t.style.display="none",1500);
}

// Events
picker.addEventListener("input", e=>{
    update(e.target.value);
});

// Buttons
document.getElementById("copyHex").onclick = ()=>copy(hexEl.textContent);
document.getElementById("copyRGB").onclick = ()=>copy(rgbEl.textContent);
document.getElementById("copyHSL").onclick = ()=>copy(hslEl.textContent);

document.getElementById("random").onclick = ()=>{

    let c = "#"+Math.floor(Math.random()*16777215).toString(16);
    picker.value = c;
    update(c);
};

document.getElementById("clear").onclick = ()=>{

    history = [];
    localStorage.removeItem("colors");
    renderHistory();
};

document.getElementById("download").onclick = ()=>{

    let text = history.join("\n");
    let blob = new Blob([text],{type:"text/plain"});

    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "colors.txt";
    a.click();
};

// init
update("#3498db");
renderHistory();