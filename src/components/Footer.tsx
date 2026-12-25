export function Footer() {
  return (
    <footer className="max-w-5xl mx-auto px-6 pt-4 pb-28 text-center text-xs leading-relaxed text-text-muted">
      <p>
        非官方粉絲作品，與 Nintendo、Niantic、Scopely
        無關。遊戲圖片與名稱的權利屬於各權利人。
      </p>
      <p>
        飾品資料與圖片來源：
        <a
          href="https://www.pikminwiki.com/Decor_Pikmin"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-text-primary"
        >
          Pikipedia
        </a>
        （文字內容採{" "}
        <a
          href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-text-primary"
        >
          CC BY-SA 4.0
        </a>
        ，經整理與翻譯）
      </p>
    </footer>
  );
}
