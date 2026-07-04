const AppUtils = {
    // 一意なIDを生成する
    createId(prefix) {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    },

    // DateをYYYY-MM-DD形式へ変換する
    toDateKey(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    },

    // DateをYYYY-MM形式へ変換する
    toMonthKey(date = new Date()) {
        return this.toDateKey(date).slice(0, 7);
    },

    // 日付文字列を日本語表示に整える
    formatDate(dateKey) {
        if (!dateKey) return "未設定";
        const date = new Date(`${dateKey}T00:00:00`);
        return new Intl.DateTimeFormat("ja-JP", {
            month: "long",
            day: "numeric",
            weekday: "short"
        }).format(date);
    },

    // 金額を円表記に整える
    formatCurrency(value) {
        return new Intl.NumberFormat("ja-JP", {
            style: "currency",
            currency: "JPY"
        }).format(Number(value || 0));
    },

    // HTMLとして表示する文字列を安全にする
    escapeHtml(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    },

    // ファイルをBase64文字列へ変換する
    readFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            if (!file || file.size === 0) {
                resolve("");
                return;
            }
            const reader = new FileReader();
            reader.onload =() => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    // 登録済み推しからIDに一致する1件を探す
    findOshi(oshiId) {
        return OshiStorage.get("oshiList").find((oshi) => oshi.id === oshiId);
    },

    // 選択中の推しIDを取得し、未選択なら先頭の推しを返す
    getSelectedOshiId() {
        const oshiList = OshiStorage.get("oshiList");
        const selectedOshiId = OshiStorage.get("selectedOshiId");
        if (oshiList.some((oshi) => oshi.id === selectedOshiId)) return selectedOshiId;
        return oshiList[0]?.id || "";
    }
};