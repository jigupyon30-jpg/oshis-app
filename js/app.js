const App = {
    // アプリ全体を初期化する
    init() {
        OshiStorage.ensureDefaults();
        SettingsFeature.apply();
        Navigation.init();
        OshiFeature.init();
        ScheduleFeature.init();
        GoodsFeature.init();
        CalendarFeature.init();
        RecordFeature.init();
        SettingsFeature.init();
        this.renderAll();
    },

    // 全ページの表示を最新データで再描画
    renderAll() {
        OshiFeature.renderOshiSelects();
        OshiFeature.renderChips();
        OshiFeature.renderProfile();
        ScheduleFeature.renderTodaySchedules();
        GoodsFeature.render();
        CalendarFeature.render();
        RecordFeature.render();
        SettingsFeature.render();
    }
};

document.addEventListener("DOMContentLoaded", () => App.init());