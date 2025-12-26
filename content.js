// ---------- helpers ----------

function extractTimeString(lcd) {
    const mainText = lcd.childNodes[0]?.textContent ?? "";
    const fraction = lcd.querySelector("span")?.textContent ?? "";
    return mainText + fraction; //"1:08.41"
}

function changeTimetoSecs(time, cubeType) {
    let total;
    
    if(time.includes(":")) {
        let mins="", secs="";
        let j=-1;

        for(let i=0; i<time.length; i++) {
            if(time[i] === ":") {
                j=i+1;
                break;
            }
            mins+=time[i];
        }
        if(j==0){
            mins="0";
        }

        for(let i=j; i<time.length; i++) {
            secs += time[i];
        }

        total = Number(mins)*60 + Number(secs);
    }else{
        // Time is under 1 minute (ss.ff)
        total = Number(time);
    }

    if(cubeType==="5x5") {
        return {
            "6x6": 2 * total,
            "7x7": 3 * total
        };
    }else if (cubeType==="6x6") {
        return {
            "5x5": 0.5 * total,
            "7x7": 1.5 * total
        };
    }else if(cubeType==="7x7") {
        return {
            "5x5": 0.33 * total,
            "6x6": 0.67 * total
        };
    }

    return null;
}

function secsToMMSS(secs) {
    const minutes = Math.floor(secs/60);
    const seconds = (secs % 60).toFixed(2).padStart(5, "0");
    return `${minutes}:${seconds}`;
}

function getCubeType(select) {
    if (select.value === "555wca") return "5x5";
    if (select.value === "666wca") return "6x6";
    if (select.value === "777wca") return "7x7";
    return null;
}

// ---------- UI ----------

function getOrCreateBox() {
    let box = document.getElementById("big-cube-times");
    if(box) return box;

    box = document.createElement("div");
    box.id = "big-cube-times";

    Object.assign(box.style, {
        position: "fixed",
        top: "10px",
        right: "10px",
        background: "black",
        color: "white",
        padding: "6px 10px",
        fontSize: "12px",
        fontFamily: "monospace",
        zIndex: 9999,
        opacity: 0.8
    });

    document.body.appendChild(box);
    return box;
}

// ---------- main update ----------

function update() {
    const lcd = document.querySelector("#lcd.activetimer");
    const cubeSelect = document.querySelector("select.twolv2");

    if(!lcd || !cubeSelect) return;

    const cubeType = getCubeType(cubeSelect);
    if(!cubeType) return;

    const timeString = extractTimeString(lcd);
    if(!timeString || timeString.trim() === "") return;

    const equivalents = changeTimetoSecs(timeString, cubeType);
    if(!equivalents) return;

    const box = getOrCreateBox();

    box.textContent = Object.entries(equivalents)
        .map(([cube, secs]) => `${cube}: ${secsToMMSS(secs)}`)
        .join(" | ");
}

// ---------- observers ----------

// update when cube changes
const cubeSelect = document.querySelector("select.twolv2");
if(cubeSelect) {
    cubeSelect.addEventListener("change", update);
}

// update when timer changes
const lcd = document.querySelector("#lcd.activetimer");
if(lcd) {
    new MutationObserver(update).observe(lcd, {
        childList: true,
        subtree: true
    });
}


update();
