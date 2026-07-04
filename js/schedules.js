const ScheduleFeature = {
    // 予定登録フォームを初期化
    init() {
        document.getElementById("scheduleForm").addEventListener("submit", (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const formData = new FormData(form);
            const schedule = {
                id: AppUtils.createId("schedule"),
                oshiId: formData.get("oshiId"),
                date: formData.get("date"),
                time: formData.get("time"),
                title: formData.get("title").trim(),
                memo: formData.get("memo").trim()
            };
            OshiStorage.add("scheduleList", schedule);
            form.reset();
            App.renderAll();
            Navigation.showPage("home");
        });
    },

    // トップページの今日の予定を描画
    renderTodaySchedules() {
        const today = AppUtils.toDateKey();
        document.getElementById("todayLabel").textContent = AppUtils.formatDate(today);
        const selectedOshiId = AppUtils.getSelectedOshiId();
        const schedules = OshiStorage.get("scheduleList")
            .filter((schedule) => schedule.date === today && schedule.oshiId === selectedOshiId)
            .sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
        const list = document.getElementById("todaySchedules");
        if (schedules.length === 0) {
            list.innerHTML = `<div class="empty-state">今日の予定はありません。</div>`;
            return;
        }
        list.innerHTML = schedules.map((schedule) => this.createScheduleItem(schedule)).join("");
    },

    // 予定カードのHTML
    createScheduleItem(schedule) {
        const oshi = AppUtils.findOshi(schedule.oshiId);
        return `
            <article class="schedule-item has-event">
                <div class="item-top">
                    <strong>
                        <span class="color-dot" style="background:${oshi?.memberColor || "#f4a8c7"}"></span>
                        ${AppUtils.escapeHtml(schedule.title)}
                    </strong>
                    <span class="pill">${schedule.time || "終日"}</span>
                </div>
                <p class="muted">${AppUtils.escapeHtml(oshi?.name || "未登録")} / ${AppUtils.escapeHtml(schedule.memo || "メモなし")}</p>
            </article>
        `;
    }
};