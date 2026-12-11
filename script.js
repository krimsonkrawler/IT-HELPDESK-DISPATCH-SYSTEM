let clock = 0;
let runningTask = null;
let queue = [];
let finished = [];

// Add a log to the UI
function addLog(message, type = "normal") {
    const logArea = document.getElementById('logArea');
    const div = document.createElement('div');
    div.className = 'log-entry';
    let colorClass = type === "preempt" ? "log-preempt" : (type === "done" ? "log-done" : "");
    div.innerHTML = `<span class="log-time">[T=${clock}]</span> <span class="${colorClass}">${message}</span>`;
    logArea.prepend(div); // Newest at the top
}

function addTicket() {
    const name = document.getElementById('taskName').value || "Unnamed Task";
    const pri = parseInt(document.getElementById('taskPriority').value);
    const time = parseInt(document.getElementById('taskTime').value);

    if (time <= 0) return alert("Time must be greater than 0");

    const newTask = { id: Date.now(), name: name, priority: pri, time: time };

    addLog(`Arrived: ${name} (P${pri}) - Needs ${time}m`);

    // THE PREEMPTION LOGIC (PEP)
    if (runningTask && newTask.priority < runningTask.priority) {
        // Higher priority arrived, interrupt current task!
        alert(`🚨 PREEMPTION TRIGGERED!\n\nP${newTask.priority} "${name}" arrived.\nTechnician paused P${runningTask.priority} "${runningTask.name}".`);
        addLog(`PREEMPTED: P${runningTask.priority} "${runningTask.name}" by P${newTask.priority} "${name}"`, "preempt");
        
        queue.push(runningTask); // Put old task back in queue
        runningTask = newTask;   // New task takes over immediately
    } else {
        queue.push(newTask);
    }

    // If tech is idle, pick up highest priority from queue
    if (!runningTask) {
        assignNext();
    }

    document.getElementById('taskName').value = '';
    render();
}

function tick() {
    clock++;
    
    if (runningTask) {
        runningTask.time--; // Work for 1 minute

        if (runningTask.time <= 0) {
            addLog(`COMPLETED: "${runningTask.name}"`, "done");
            finished.push(runningTask);
            runningTask = null;
            assignNext(); // Pick up next task
        }
    } else {
        assignNext();
    }
    render();
}

function assignNext() {
    if (queue.length === 0) return;
    
    // Sort queue by Priority (1 is highest), then by arrival time
    queue.sort((a, b) => a.priority - b.priority || a.id - b.id);
    
    runningTask = queue.shift(); // Take the best one
    addLog(`RESUMED/STARTED: "${runningTask.name}" (P${runningTask.priority})`);
}

function render() {
    document.getElementById('clock').innerText = clock;

    // Render Running Tech
    const runDiv = document.getElementById('runningArea');
    if (runningTask) {
        runDiv.className = "task-card task-running";
        runDiv.innerHTML = `<b>${runningTask.name}</b><br>Priority: P${runningTask.priority}<br>Time left: ${runningTask.time} mins`;
    } else {
        runDiv.className = "idle";
        runDiv.innerHTML = "Idle - Waiting for tasks...";
    }

    // Render Queue
    const qDiv = document.getElementById('queueArea');
    qDiv.innerHTML = "";
    if (queue.length === 0) {
        qDiv.innerHTML = '<p class="empty-text">Queue is empty.</p>';
    } else {
        queue.forEach(t => {
            qDiv.innerHTML += `<div class="task-card task-waiting">
                <b>${t.name}</b> (P${t.priority})<br>Time left: ${t.time}m
            </div>`;
        });
    }
}