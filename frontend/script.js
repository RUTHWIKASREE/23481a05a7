async function analyze() {
    let text = document.getElementById("text").value;
    let context = document.getElementById("context").value;
    let fileInput = document.getElementById("fileUpload");

    document.getElementById("spinner").style.display = "block"; // show spinner

    if (fileInput.files.length > 0) {
        let reader = new FileReader();
        reader.onload = async function(e) {
            text += "\n" + e.target.result; // Append file content
            await sendToBackend(text, context);
        };
        reader.readAsText(fileInput.files[0]);
    } else {
        await sendToBackend(text, context);
    }
}

async function sendToBackend(text, context) {
    try {
        const response = await fetch("http://localhost:5000/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, context })
        });

        const data = await response.json();
        document.getElementById("spinner").style.display = "none"; // hide spinner

        let resultBox = document.getElementById("result");
        let color;
        if (data.level === "High") color = "#ff4d4d"; // red
        else if (data.level === "Medium") color = "#ffcc00"; // yellow
        else color = "#4a90e2"; // blue for low risk

        resultBox.style.backgroundColor = color;
        resultBox.style.color = "white";
        resultBox.innerText =
            `Risk: ${data.level} (${data.riskScore}%)\n` +
            `Sensitive Data: ${data.sensitiveData.join(", ")}\n` +
            `Suggestions: ${data.suggestions.join(", ")}`;

        updateProgressBar(data.riskScore, color);
        addToHistory(data);
    } catch (error) {
        document.getElementById("spinner").style.display = "none";
        document.getElementById("result").innerText = "❌ Error connecting to backend.";
    }
}

function updateProgressBar(score, color) {
    let bar = document.getElementById("progressBar").firstElementChild;
    bar.style.width = score + "%";
    bar.style.backgroundColor = color;
    bar.innerText = score + "%";
}

function downloadReport() {
    let content = document.getElementById("result").innerText;
    if (!content) {
        alert("No report available yet!");
        return;
    }
    let blob = new Blob([content], { type: "text/plain" });
    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "privacy_report.txt";
    link.click();
}

function addToHistory(data) {
    let historyList = document.getElementById("historyList");
    let item = document.createElement("li");
    item.innerText = `Risk: ${data.level} (${data.riskScore}%) - Sensitive: ${data.sensitiveData.join(", ")}`;
    historyList.appendChild(item);
}

function toggleOptions() {
    let menu = document.getElementById("optionsMenu");
    menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function showHistory() {
    document.getElementById("history").scrollIntoView({ behavior: "smooth" });
}