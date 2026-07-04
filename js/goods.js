const GoodsFeature = {
    // グッズ登録と絞り込み操作を初期化
    init() {
        document.getElementById("goodsForm").addEventListener("submit", (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const formData = new FormData(form);
            const goods = {
                id: AppUtils.createId("goods"),
                oshiId: formData.get("oshiId"),
                name: formData.get("name").trim(),
                price: Number(formData.get("price")),
                purchaseDate: formData.get("purchaseDate"),
                memo: formData.get("memo").trim()
            };
            OshiStorage.add("goodsList", goods);
            form.reset();
            App.renderAll();
            Navigation.showPage("goods");
        });

        document.getElementById("goodsOshiFilter").addEventListener("change", () => this.render());
        document.getElementById("goodsMonthFilter").addEventListener("change", () => this.render());
    },

    // 推し絞り込みセレクトを描画
    renderFilters() {
        const oshiList = OshiStorage.get("oshiList");
        const filter = document.getElementById("goodsOshiFilter");
        const currentValue = filter.value || "all";
        filter.innerHTML = `<option value="all">すべて</option>` + oshiList.map((oshi) => (
            `<option value="${oshi.id}">${AppUtils.escapeHtml(oshi.name)}</option>`
        )).join("");
        filter.value = [...filter.options].some((option) => option.value === currentValue) ? currentValue : "all";

        const monthFilter = document.getElementById("goodsMonthFilter");
        if (!monthFilter.value) monthFilter.value = AppUtils.toMonthKey();
    },

    // グッズ管理ページを描画
    render() {
        this.renderFilters();
        const selectedOshi = document.getElementById("goodsOshiFilter").value;
        const selectedMonth = document.getElementById("goodsMonthFilter").value;
        const goodsList = OshiStorage.get("goodsList")
            .filter((goods) => selectedOshi === "all" || goods.oshiId === selectedOshi)
            .filter((goods) => !selectedMonth || goods.purchaseDate.startsWith(selectedMonth))
            .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));

        this.renderSummary(goodsList, selectedMonth);
        const list = document.getElementById("goodsList");
        if (goodsList.length === 0) {
            list.innerHTML = `<div class="empty-state">条件に合うグッズはありません。</div>`;
            return;
        }
        list.innerHTML = goodsList.map((goods) => this.createGoodsItem(goods)).join("");
        list.querySelectorAll("[data-delete-goods]").forEach((button) => {
            button.addEventListener("click", () => {
                OshiStorage.deleteById("goodsList", button.dataset.deleteGoods);
                this.render();
            });
        });
    },

    // 月合計と推しごとの月合計を再計算して表示
    renderSummary(goodsList, selectedMonth) {
        const total = goodsList.reduce((sum, goods) => sum + Number(goods.price || 0), 0);
        const byOshi = goodsList.reduce((result, goods) => {
            result[goods.oshiId] = (result[goods.oshiId] || 0) + Number(goods.price || 0);
            return result;
        }, {});
        const byOshiText = Object.entries(byOshi).map(([oshiId, amount]) => {
            const oshi = AppUtils.findOshi(oshiId);
            return `${AppUtils.escapeHtml(oshi?.name || "未登録")} ${AppUtils.formatCurrency(amount)}`;
        }).join("<br>") || "なし";

        document.getElementById("goodsSummary").innerHTML = `
            <div class="summary-card">
                <span>${selectedMonth || "全期間"} 合計</span>
                <strong>${AppUtils.formatCurrency(total)}</strong>
            </div>
            <div class="summary-card">
                <span>推しごとの月合計</span>
                <strong>${byOshiText}</strong>
            </div>
        `;
    },

    // グッズカードのHTML
    createGoodsItem(goods) {
        const oshi = AppUtils.findOshi(goods.oshiId);
        return `
            <article class="goods-item">
                <div class="item-top">
                    <strong>
                        <span class="color-dot" style="background:${oshi?.memberColor || "#f4a8c7"}"></span>
                        ${AppUtils.escapeHtml(goods.name)}
                    </strong>
                    <button class="danger-button" type="button" data-delete-goods="${goods.id}">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
                <p class="muted">${AppUtils.escapeHtml(oshi?.name || "未登録")} / ${AppUtils.formatDate(goods.purchaseDate)}</p>
                <p>
                    <strong>${AppUtils.formatCurrency(goods.price)}</strong>
                </p>
                <p class="muted">${AppUtils.escapeHtml(goods.memo || "メモなし")}</p>
            </article>
        `;
    }
};