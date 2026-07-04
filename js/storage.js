const STORAGE_KEYS = {
    oshiList: "oshiList",
    scheduleList: "scheduleList",
    goodsList: "goodList",
    calendarMemos: "calendarMemos",
    recordList: "recordList",
    settings: "settings",
    selectedOshiId: "selectedOshiId"
};

const DEFAULT_VALUES = {
    oshiList: [],
    scheduleList: [],
    goodsList: [],
    calendarMemos: [],
    recordList: [],
    settings: {darkMode: false, fontSize: "medium"},
    selectedOshiId: ""
};

const OshiStorage = {
    // LocalStorageから指定キーの値を取得する
    get(key) {
        const rawValue = localStorage.getItem(STORAGE_KEYS[key]);
        if (rawValue === null) return structuredClone(DEFAULT_VALUES[key]);
        try {
            return JSON.parse(rawValue);
        } catch {
            return structuredClone(DEFAULT_VALUES[key]);
        }
    },

    // LocalStorageへ指定キーの値を保存する
    set(key, value) {
        localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
        return value;
    },

    // 指定キーのLocalStorageデータを削除する
    remove(key) {
        localStorage.removeItem(STORAGE_KEYS[key]);
    },

    // 配列データへ1件追加して保存する
    add(key, item) {
        const list = this.get(key);
        const nextList = [item, ...list];
        this.set(key, nextList);
        return nextList;
    },

    // 配列データの1件を更新して保存する
    update(key, id, updater) {
        const list = this.get(key);
        const nextList = list.map((item) => item.id === id ? {
            ...item,
            ...updater(item)
        } : item);
        this.set(key, nextList);
        return nextList;
    },

    // 配列データから1件削除して保存する
    deleteById(key, id) {
        const list = this.get(key);
        const nextList = list.filter((item) => item.id !== id);
        this.set(key, nextList);
        return nextList;
    },

    // 全キーに初期値を用意する
    ensureDefaults() {
        Object.keys(DEFAULT_VALUES).forEach((key) => {
            if (localStorage.getItem(STORAGE_KEYS[key]) === null) {
                this.set(key, DEFAULT_VALUES[key]);
            }
        });
    }
};