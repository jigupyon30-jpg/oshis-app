const RecordFeature = {
    // 自由記録フォームを初期化する
    init() {
        document.getElementById("recordForm").addEventListener("submit", async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const formData = new FormData(form);
            const bodyElement = document.getElementById("recordBody");
            const body = bodyElement.innerText.trim();
            const photo = await AppUtils.readFileAsDataUrl(formData.get("photo"));
            // 動画はBase64化すると容量が大きく、LocalStorageの上限に引っかかる可能性があります。
            const video = await AppUtils.readFileAsDataUrl(formData.get("video"));
            const record = {
                id: AppUtils.createId("record"),
                oshiId: formData.get("oshiId"),
                category: formData.get("category"),
                body,
                photo,
                video,
                createdAt: new Date().toISOString()
            };
            OshiStorage.add("recordList", record);
            form.reset();
            bodyElement.textContent = "";
            App.renderAll();
        });
    },

    // 保存した自由記録一覧を描画
    render() {
        const records = OshiStorage.get("recordList")
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const list = document.getElementById("recordList");
        if (records.length === 0) {
            list.innerHTML = `<div class="empty-state">まだ記録がありません。</div>`;
            return;
        }

        list.innerHTML = records.map((record) => this.createRecordItem(record)).join("");
        list.querySelectorAll("[data-delete-record]").forEach((button) => {
            button.addEventListener("click", () => {
                OshiStorage.deleteById("recordList", button.dataset.deleteRecord);
                this.render();
            });
        });
    },

    // 自由記録カードのHTML
    createRecordItem(record) {
        const oshi = AppUtils.findOshi(record.oshiId);
        const createdAt = new Intl.DateTimeFormat("ja-JP", {
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }).format(new Date(record.createdAt));
        const hasPhoto = record.photo?.startsWith("data:image/");
        const hasVideo = record.video?.startsWith("data:video/");
        const photoHtml = hasPhoto ? `<img src="${record.photo}" alt="記録写真">` : "";
        const videoHtml = hasVideo ? `<video src="${record.video}" controls playsinline></video>` : "";
        const mediaHtml = photoHtml || videoHtml ? `<div class="record-media">${photoHtml}${videoHtml}</div>` : "";

        return `
            <article class="record-item">
                <div class="item-top">
                    <strong>
                        <span class="color-dot" style="background:${oshi?.memberColor || "#f4a8c7"}"></span>
                        ${AppUtils.escapeHtml(record.category)}
                    </strong>
                    <button class="danger-button" type="button" data-delete-record="${record.id}">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
                <p class="muted">${AppUtils.escapeHtml(oshi?.name || "未登録")} / ${createdAt}</p>
                <p>${AppUtils.escapeHtml(record.body).replaceAll("\n", "<br>")}</p>
                ${mediaHtml}
            </article>
        `;
    }
};