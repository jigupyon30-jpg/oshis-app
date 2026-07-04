const OshiFeature = {
    // 推し登録フォームを初期化する
    init() {
        document.getElementById("oshiForm").addEventListener("submit", async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const formData = new FormData(form);
            const name = formData.get("name").trim();
            if (!name) {
                alert("推しの名前を入力してください。");
                return;
            }
            const icon = await AppUtils.readFileAsDataUrl(formData.get("icon"));
            const oshi = {
                id: AppUtils.createId("oshi"),
                name,
                birthday: formData.get("birthday"),
                groupName: formData.get("groupName").trim(),
                memberColor: formData.get("memberColor") || "#f4a8c7",
                icon
            };
            OshiStorage.add("oshiList", oshi);
            OshiStorage.set("selectedOshiId", oshi.id);
            form.reset();
            form.memberColor.value = "#f5a9c8";
            this.renderOshiSelects();
            App.renderAll();
        });
    },

    // 推し名が空でも選択肢が空白にならない表示名を返す
    getDisplayName(oshi) {
        return oshi.name?.trim() || "名前未設定の推し";
    },

    // 全ページの推し選択セレクトを描画する
    renderOshiSelects() {
        const oshiList = OshiStorage.get("oshiList");
        const selectedOshiId = AppUtils.getSelectedOshiId();
        document.querySelectorAll("[data-oshi-select]").forEach((select) => {
            if (oshiList.length === 0) {
                select.innerHTML = `<option value="">先に推しを登録してください</option>`;
                select.value = "";
                select.disabled = true;
                return;
            }

            select.innerHTML = oshiList.map((oshi) => (
                `<option value="${oshi.id}"}>${AppUtils.escapeHtml(this.getDisplayName(oshi))}</option>`
            )).join("");
            select.value = selectedOshiId;
            select.disabled = false;
        });
    },

    // トップページの推し切り替えチップを描画
    renderChips() {
        const chipArea = document.getElementById("oshiChips");
        const oshiList = OshiStorage.get("oshiList");
        const selectedOshiId = AppUtils.getSelectedOshiId();
        if (oshiList.length === 0) {
            chipArea.innerHTML = `<div class="empty-state">登録ページで推しを登録してください。</div>`;
            return;
        }
        chipArea.innerHTML = oshiList.map((oshi) => `
            <button class="oshi-chip ${oshi.id === selectedOshiId ? "is-active" : ""}" type="button" data-oshi-chip="${oshi.id}">
                <span class="color-dot" style="background:${oshi.memberColor}"></span>
                ${AppUtils.escapeHtml(oshi.name)}
            </button>
        `).join("");
        chipArea.querySelectorAll("[data-oshi-chip]").forEach((button) => {
            button.addEventListener("click", () => {
                OshiStorage.set("selectedOshiId", button.dataset.oshiChip);
                App.renderAll();
            });
        });
    },

    // トップページの選択中プロフィールを描画
    renderProfile() {
        const profile = document.getElementById("homeProfile");
        const selectedOshiId = AppUtils.getSelectedOshiId();
        const oshi = AppUtils.findOshi(selectedOshiId);
        if (!oshi) {
            profile.innerHTML = `
                <div class="profile-icon profile-placeholder">
                    <i class="fa-solid fa-heart"></i>
                </div>
                <div class="profile-meta">
                    <h3>まだ推しが登録されていません</h3>
                    <p class="muted">登録ページから最初の推しを追加しましょう。</p>
                </div>
            `;
            return;
        }
        const iconHtml = oshi.icon
            ? `<img class="profile-icon" src="${oshi.icon}" alt="${AppUtils.escapeHtml(oshi.name)}のアイコン">`
            : `<div class="profile-icon profile-placeholder"><i class="fa-solid fa-heart"></i></div>`;

            profile.innerHTML = `
                ${iconHtml}
                <div class="profile-meta">
                    <h3 class="profile-name">
                        <span class="color-dot" style="background:${oshi.memberColor}"></span>
                        ${AppUtils.escapeHtml(oshi.name)}
                    </h3>
                    <div class="muted">
                        <i class="fa-solid fa-cake-candles"></i>
                        ${AppUtils.formatDate(oshi.birthday)}
                    </div>
                    <div class="muted">
                        <i class="fa-solid fa-users"></i>
                        ${AppUtils.escapeHtml(oshi.groupName || "グループ未設定")}
                    </div>
                </div>
            `;
    }
};