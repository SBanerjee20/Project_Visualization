document.addEventListener('DOMContentLoaded', () => {
    const storyText = document.getElementById('story-text');
    const nextBtn = document.getElementById('next-btn');
    const progress = document.getElementById('progress');
    const canvas = document.getElementById('visual-canvas');
    const ctx = canvas.getContext('2d');

    const simulateBtn = document.getElementById('simulate-btn');
    const resetBtn = document.getElementById('reset-btn');
    const simulationOutput = document.getElementById('simulation-output');

    const storySteps = [
        "Step 1: Bots and scrapers can silently collect public data.",
        "Step 2: API & Governance Control prevents abuse via rate limits, monitoring, and audit logs.",
        "Step 3: BodyGuard ensures only allowed requests reach recipients; others are monitored."
    ];

    let currentStep = 0;
    nextBtn.addEventListener('click', () => {
        currentStep++;
        if (currentStep < storySteps.length) {
            storyText.textContent = storySteps[currentStep];
            progress.textContent = `Step ${currentStep + 1} / ${storySteps.length}`;
        } else {
            storyText.textContent = "Demo Ready: Send requests below!";
            nextBtn.style.display = "none";
            progress.textContent = "All steps completed";
        }
    });

    const recipientNames = ["Bob", "Clara", "David", "Eva", "Frank", "Grace", "Hannah", "Ivy", "Jack", "Liam"];
    const recipients = [];
    for (let i = 0; i < 10; i++) {
        recipients.push({
            x: 80 + i * 90,
            y: 300,
            name: recipientNames[i]
        });
    }

    function drawStaticDiagram() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#007bff";
        ctx.fillRect(50, 100, 120, 50);
        ctx.fillStyle = "#fff";
        ctx.font = "14px Arial";
        ctx.fillText("User: Alice", 60, 130);

        ctx.fillStyle = "#ff6600";
        ctx.fillRect(220, 100, 140, 50);
        ctx.fillStyle = "#fff";
        ctx.fillText("BodyGuard Check", 230, 130);

        recipients.forEach(rec => {
            ctx.fillStyle = "#28a745";
            ctx.fillRect(rec.x, rec.y, 70, 40);
            ctx.fillStyle = "#fff";
            ctx.font = "12px Arial";
            ctx.fillText(rec.name, rec.x + 10, rec.y + 25);
        });
    }

    const connections = [];
    const MAX_REQUESTS = 5;
    const WINDOW_TIME = 10000;
    let timestamps = [];
    let monitoredUsers = [];
    let totalRequests = 0;

    simulateBtn.addEventListener('click', () => {
        const now = Date.now();
        timestamps = timestamps.filter(t => now - t < WINDOW_TIME);
        timestamps.push(now);
        totalRequests++;

        let status;
        let targetRec = null;

        if (timestamps.length > MAX_REQUESTS) {
            status = "blocked";
            simulationOutput.textContent = `🚫 Blocked by BodyGuard! Alice monitored (${timestamps.length} in 10s, ${totalRequests} total)`;
            simulationOutput.style.color = "red";
            monitoredUsers.push({ user: "Alice", time: new Date().toLocaleTimeString() });
        } else {
            status = "allowed";
            targetRec = recipients[Math.floor(Math.random() * recipients.length)];
            simulationOutput.textContent = `✅ Allowed. ${timestamps.length} in 10s, ${totalRequests} total → Sent to ${targetRec.name}`;
            simulationOutput.style.color = "green";
        }

        connections.push({
            x: 170,
            y: 125,
            stage: "toBodyGuard",
            color: status === "allowed" ? "green" : "red",
            status: status,
            targetRec: targetRec
        });
    });

    resetBtn.addEventListener('click', () => {
        connections.length = 0;
        timestamps = [];
        monitoredUsers.length = 0;
        totalRequests = 0;
        simulationOutput.textContent = "Simulation reset!";
        simulationOutput.style.color = "black";
        drawStaticDiagram();
    });

    function animate() {
        drawStaticDiagram();

        connections.forEach((conn, index) => {
            if (conn.stage === "toBodyGuard") {
                const targetX = 220;
                conn.x += (targetX - conn.x) * 0.03;
                if (Math.abs(conn.x - targetX) < 1) {
                    conn.stage = "pause";
                    conn.pauseStart = Date.now();
                }
            } else if (conn.stage === "pause") {
                if (Date.now() - conn.pauseStart > 500) {
                    conn.stage = conn.status === "allowed" ? "toRecipient" : "blocked";
                }
            } else if (conn.stage === "toRecipient" && conn.targetRec) {
                conn.x += (conn.targetRec.x - conn.x) * 0.03;
                conn.y += (conn.targetRec.y - conn.y) * 0.03;
                if (Math.abs(conn.x - conn.targetRec.x) < 1 && Math.abs(conn.y - conn.targetRec.y) < 1) {
                    connections.splice(index, 1);
                }
            } else if (conn.stage === "blocked") {
                conn.x = 220;
                conn.y = 125;
            }

            const targetDrawX = conn.stage === "toRecipient" && conn.targetRec ? conn.targetRec.x + 35 : 220;
            const targetDrawY = conn.stage === "toRecipient" && conn.targetRec ? conn.targetRec.y + 20 : conn.y;
            drawArrow(conn.x, conn.y, targetDrawX, targetDrawY, conn.color);
        });

        requestAnimationFrame(animate);
    }

    function drawArrow(x1, y1, x2, y2, color) {
        const headlen = 8;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const angle = Math.atan2(dy, dx);

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - headlen * Math.cos(angle - Math.PI / 6), y2 - headlen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x2 - headlen * Math.cos(angle + Math.PI / 6), y2 - headlen * Math.sin(angle + Math.PI / 6));
        ctx.lineTo(x2, y2);
        ctx.fill();
    }

    drawStaticDiagram();
    animate();
});
