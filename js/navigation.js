const Navigation = {
    currentPage: "home",

    // 下部ナビとヘッダーのページ移動を初期化する
    init() {
        document.querySelectorAll("[data-page-link]").forEach((button) => {
            button.addEventListener("click", () => this.showPage(button.dataset.pageLink));
        });
    },

    // 指定ページからふわっと切り替える
    showPage(pageName) {
        this.currentPage = pageName;
        document.querySelectorAll(".page").forEach((page) => {
            page.classList.toggle("is-active", page.dataset.page === pageName);
        });
        document.querySelectorAll(".nav-item").forEach((item) => {
            item.classList.toggle("is-active", item.dataset.pageLink === pageName);
        });
        App.renderAll();
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
};