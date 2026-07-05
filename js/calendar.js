const CalendarFeature = {
    currentMonth: new Date(),

    // カレンダーの月移動ボタンを初期化
    init() {
        document.getElementById("prevMonthBtn").addEventListener("click", () => {
            this.currentMonth = new Date(this.currentMonth.getFullYear(),
        this.currentMonth.getMonth() - 1, 1);
            this.render();
        });
        document.getElementById("nextMonthBtn").addEventListener("click", () => {
            this.currentMonth = new Date(this.currentMonth.getFullYear(),
        this.currentMonth.getMonth() + 1, 1);
        this.render();
        });
    },

    // 縦型カレンダーを描画
    render() {
        const year = this.currentMonth.getFullYear();
        const month = this.currentMonth.getMonth();
        const dayInMonth = new Date(year, month + 1, 0).getDate();
        const schedules = OshiStorage.get("scheduleList");
        const memos = OshiStorage.get("calendarMemos");
        const formatter = new Intl.DateTimeFormat("ja-JP", {
            year: "numeric",
            month: "long"
        });
        document.getElementById("calendarMonthTitle").textContent = formatter.format(this.currentMonth);

        const days = Array.from({
            length: dayInMonth
        }, (_, index) => {
            const date = new Date(year, month, index + 1);
            const dateKey = AppUtils.toDateKey(date);
            const daySchedules = schedules
                .filter((schedule) => schedule.date === dateKey)
                .sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
            return this.createDayItem(date, dateKey, daySchedules, memos[dateKey] || "");
        });

        const list = document.getElementById("calendarList");
        list.innerHTML = days.join("");
        list.querySelectorAll("[data-calendar-memo]").forEach((textarea) => {
            textarea.addEventListener("input", () => {
                const nextMemos = OshiStorage.get("calendarMemos");
                nextMemos[textarea.dataset.calendarMemo] = textarea.value;
                OshiStorage.set("calendarMemos", nextMemos);
            });
        });
    },

    // 1日分のカレンダー行HTML
    createDayItem(date, dateKey, schedules, memo) {
        const weekday = new Intl.DateTimeFormat("ja-JP", {
            weekday: "short"
        }).format(date);
        const scheduleHtml = schedules.length
            ? schedules.map((schedule) => {
                const oshi = AppUtils.findOshi(schedule.oshiId);
                return `<div class="muted"><span class="color-dot" style="background:${oshi?.memberColor || "#f4a8c7"}"></span> ${schedule.time || "終日"}
                ${AppUtils.escapeHtml(schedule.title)}</div>`;
            }).join("")
            : `<div class="muted">予定なし</div>`;
        return `
            <article class="calendar-day" ${schedules.length ? "has-event" : ""}">
                <div class="calendar-date">${date.getDate()}日
                    <span class="pill">${weekday}</span>
                </div>
                <div>${scheduleHtml}</div>
                <textarea class="calendar-memo" data-calendar-memo="${dateKey}" placeholder="一言メモ">${AppUtils.escapeHtml(memo)}</textarea>
            </article>
        `;
    }
};