document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const elements = {
        eventNameDisplay: document.getElementById('event-name-display'),
        daysValue: document.getElementById('days'),
        hoursValue: document.getElementById('hours'),
        minutesValue: document.getElementById('minutes'),
        secondsValue: document.getElementById('seconds'),
        progressBar: document.getElementById('progress-bar'),
        editEventBtn: document.getElementById('edit-event-btn'),
        settingsSection: document.getElementById('settings-section'),
        presetTabs: document.querySelectorAll('.tab-btn'),
        customNameInput: document.getElementById('custom-name'),
        customDateInput: document.getElementById('custom-date'),
        saveBtn: document.getElementById('save-btn'),
        cancelBtn: document.getElementById('cancel-btn')
    };

    let targetDate = new Date();
    let eventName = "";
    let timerInterval = null;
    let createdDate = new Date();
    
    const presets = {
        summer: { name: '夏休みまで', get date() { 
            let year = new Date().getFullYear();
            let d = new Date(`${year}-07-20T00:00:00`);
            if (new Date() > d) d = new Date(`${year + 1}-07-20T00:00:00`);
            return d;
        } },
        newyear: { name: 'お正月まで', get date() { 
            return new Date(`${new Date().getFullYear() + 1}-01-01T00:00:00`); 
        } },
        gw: { name: 'ゴールデンウィークまで', get date() { 
            let year = new Date().getFullYear();
            let d = new Date(`${year}-04-29T00:00:00`);
            if (new Date() > d) d = new Date(`${year + 1}-04-29T00:00:00`);
            return d;
        }}
    };

    // Check local storage for saved event
    const loadSavedEvent = () => {
        const saved = localStorage.getItem('countdown_event');
        if (saved) {
            const data = JSON.parse(saved);
            targetDate = new Date(data.date);
            eventName = data.name;
            createdDate = new Date(data.created || new Date().toISOString());
        } else {
            // Default to next New Year
            targetDate = presets.newyear.date;
            eventName = presets.newyear.name;
            createdDate = new Date();
        }
        updateDisplay();
        startTimer();
    };

    const updateDisplay = () => {
        elements.eventNameDisplay.textContent = eventName;
    };

    const calculateTimeRemaining = () => {
        const now = new Date();
        const total = Date.parse(targetDate) - Date.parse(now);
        
        if (total <= 0) {
            return {
                total: 0,
                days: 0,
                hours: 0,
                minutes: 0,
                seconds: 0
            };
        }

        const seconds = Math.floor((total / 1000) % 60);
        const minutes = Math.floor((total / 1000 / 60) % 60);
        const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
        const days = Math.floor(total / (1000 * 60 * 60 * 24));

        return {
            total,
            days,
            hours,
            minutes,
            seconds
        };
    };

    const formatNumber = (num) => {
        return num.toString().padStart(2, '0');
    };

    const updateProgressBar = (totalRemaining) => {
        const totalDuration = Date.parse(targetDate) - Date.parse(createdDate);
        if (totalDuration <= 0) {
            elements.progressBar.style.width = '100%';
            return;
        }
        
        let progress = ((totalDuration - totalRemaining) / totalDuration) * 100;
        progress = Math.max(0, Math.min(100, progress));
        elements.progressBar.style.width = `${progress}%`;
    };

    const updateTimer = () => {
        const t = calculateTimeRemaining();
        
        elements.daysValue.textContent = formatNumber(t.days);
        elements.hoursValue.textContent = formatNumber(t.hours);
        elements.minutesValue.textContent = formatNumber(t.minutes);
        elements.secondsValue.textContent = formatNumber(t.seconds);
        
        updateProgressBar(t.total);

        if (t.total <= 0) {
            clearInterval(timerInterval);
        }
    };

    const startTimer = () => {
        if (timerInterval) clearInterval(timerInterval);
        updateTimer();
        timerInterval = setInterval(updateTimer, 1000);
    };

    // Event Listeners
    elements.editEventBtn.addEventListener('click', () => {
        elements.settingsSection.style.display = 'block';
        elements.settingsSection.scrollIntoView({ behavior: 'smooth' });
    });

    elements.cancelBtn.addEventListener('click', () => {
        elements.settingsSection.style.display = 'none';
    });

    elements.presetTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            elements.presetTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            
            const presetKey = e.target.getAttribute('data-preset');
            const preset = presets[presetKey];
            
            elements.customNameInput.value = preset.name;
            elements.customDateInput.value = preset.date.toISOString().split('T')[0];
        });
    });

    elements.saveBtn.addEventListener('click', () => {
        const newName = elements.customNameInput.value.trim();
        const newDateStr = elements.customDateInput.value;
        
        if (!newName || !newDateStr) {
            alert('イベント名と日付を入力してください。');
            return;
        }

        const newDate = new Date(`${newDateStr}T00:00:00`);
        
        if (newDate <= new Date()) {
            alert('未来の日付を選択してください。');
            return;
        }

        eventName = newName;
        targetDate = newDate;
        createdDate = new Date();
        
        localStorage.setItem('countdown_event', JSON.stringify({
            name: eventName,
            date: targetDate.toISOString(),
            created: createdDate.toISOString()
        }));

        updateDisplay();
        startTimer();
        
        elements.settingsSection.style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Set initial input values based on first preset
    elements.customNameInput.value = presets.summer.name;
    elements.customDateInput.value = presets.summer.date.toISOString().split('T')[0];

    // Initialize
    loadSavedEvent();
});
