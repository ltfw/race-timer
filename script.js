document.addEventListener('DOMContentLoaded', () => {
    const timerDisplay = document.querySelector('.timer');
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const setNamesBtn = document.getElementById('set-names-btn');
    const nameInput = document.getElementById('name-input');
    const trackContainer = document.querySelector('.track-container');
    const winnerDisplay = document.getElementById('winner-display');

    let startTime;
    let timerInterval;
    let isRunning = false;
    let racers = [];
    let winnerFound = false;
    let animationFrameId;

    const emojiList = ['😊', '😂', '😎', '😜', '🤩', '👍', '🥳', '🚀', '🔥', '🏆'];

    // default
    let nameList = ['Aron', 'Budi', 'Citra', 'Deni'];

    function createRacers() {
        trackContainer.querySelectorAll('.racer-lane').forEach(lane => lane.remove());
        racers = [];

        const maxRacers = Math.min(nameList.length, emojiList.length);

        for (let i = 0; i < maxRacers; i++) {
            const racerLane = document.createElement('div');
            racerLane.classList.add('racer-lane');

            const racerDiv = document.createElement('div');
            racerDiv.classList.add('racer');
            racerDiv.dataset.id = i;

            const emojiSpan = document.createElement('span');
            emojiSpan.classList.add('emoji');
            emojiSpan.textContent = emojiList[i];

            const nameSpan = document.createElement('span');
            nameSpan.classList.add('racer-name');
            nameSpan.textContent = nameList[i];

            racerDiv.appendChild(emojiSpan);
            racerDiv.appendChild(nameSpan);
            racerLane.appendChild(racerDiv);
            trackContainer.appendChild(racerLane);

            racers.push({
                id: i,
                name: nameList[i],
                emoji: emojiList[i],
                element: racerDiv,
                position: -100,
                speed: Math.random() * 60 + 40
            });
        }
    }

    function startRace() {
        if (isRunning) return;
        isRunning = true;
        winnerFound = false;

        startBtn.disabled = true;
        resetBtn.disabled = true;
        winnerDisplay.textContent = '';

        startTime = Date.now();
        timerInterval = setInterval(updateTimer, 1000);

        let lastTimestamp = performance.now();
        function raceLoop(timestamp) {
            const deltaTime = (timestamp - lastTimestamp) / 1000;
            lastTimestamp = timestamp;

            updateRace(deltaTime);

            if (isRunning) {
                animationFrameId = requestAnimationFrame(raceLoop);
            }
        }
        animationFrameId = requestAnimationFrame(raceLoop);
    }

    function updateRace(deltaTime) {
        if (winnerFound) return;

        const finishLine = document.querySelector('.finish-line');
        const finishRect = finishLine.getBoundingClientRect();

        for (let racer of racers) {
            racer.speed += (Math.random() - 0.5) * 20; 
            if (racer.speed < 30) racer.speed = 30;
            if (racer.speed > 120) racer.speed = 120;

            racer.position += racer.speed * deltaTime;
            racer.element.style.transform = `translateX(${racer.position}px)`;

            const racerRect = racer.element.getBoundingClientRect();
            if (racerRect.right >= finishRect.left && !winnerFound) {
                winnerFound = true;
                stopRace(racer);
                break;
            }
        }
    }

    function updateTimer() {
        const elapsedTime = Date.now() - startTime;
        const totalSeconds = Math.floor(elapsedTime / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        const formatTime = (value) => value.toString().padStart(2, '0');
        timerDisplay.textContent = `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}`;
    }

    function stopRace(winner) {
        if (!isRunning) return;
        isRunning = false;

        clearInterval(timerInterval);
        cancelAnimationFrame(animationFrameId);

        racers.forEach(racer => { racer.speed = 0; });

        const emojiSpan = winner.element.querySelector('.emoji');
        if (emojiSpan) {
            emojiSpan.classList.add('winner');
        }

        winnerDisplay.innerHTML = `🏆 Pemenangnya adalah <span style="color: #ffc107;">${winner.name} ${winner.emoji}</span>! 🎉`;

        startBtn.disabled = false;
        resetBtn.disabled = false;
    }

    function resetTimer() {
        isRunning = false;
        winnerFound = false;
        clearInterval(timerInterval);
        cancelAnimationFrame(animationFrameId);

        timerDisplay.textContent = '00:00:00';
        winnerDisplay.textContent = '';
        
        racers.forEach(racer => {
            racer.element.style.transform = 'translateX(-100%)';
        });

        startBtn.disabled = false;
        resetBtn.disabled = false;
        createRacers();
    }

    setNamesBtn.addEventListener('click', () => {
        const input = nameInput.value.trim();
        if (input) {
            const names = input.split(',').map(n => n.trim()).filter(n => n.length > 0);
            if (names.length > 10) {
                alert("Maksimal 10 peserta!");
                nameList = names.slice(0, 10);
            } else {
                nameList = names;
            }
        } else {
            alert("Silakan masukkan minimal 1 nama.");
        }
        createRacers();
    });

    startBtn.addEventListener('click', startRace);
    resetBtn.addEventListener('click', resetTimer);

    createRacers();
});
