const SettingsFeature = {
    // 設定画面の操作を初期化
    init() {
        document.getElementById("darkModeToggle").addEventListener("change", (event) => {
            const settings = OshiStorage.get("settings");
            settings.darkMode = event.target.checked;
            OshiStorage.set("settings", settings);
            this.apply();
            this.render();
        });
        document.getElementById("fontSizeGroup").addEventListener("click", (event) => {
            const button = event.target.closest("[data-font-size]");
            if (!button) return;
            const settings = OshiStorage.get("settings");
            settings.fontSize = button.dataset.fontSize;
            OshiStorage.set("settings", settings);
            this.apply();
            this.render();
        });
    },

    // 保存済み設定をbodyクラスに反映
    apply() {
        const settings = OshiStorage.get("settings");
        document.body.classList.toggle("is-dark", Boolean(settings.darkMode));
        document.body.classList.remove("font-small", "font-medium", "font-large");
        document.body.classList.add(`font-${settings.fontSize || "medium"}`);
    },

    // 設定画面の現在値を描画
    render() {
        const settings = OshiStorage.get("settings");
        document.getElementById("darkModeToggle").checked = Boolean(settings.darkMode);
        document.querySelectorAll("[data-font-size]").forEach((button) => {
            button.classList.toggle("is-active", button.dataset.fontSize === (settings.fontSize || "medium"));
        });
    }
};