import {
  countCollected,
  parseBackup,
  serializeBackup,
} from "@/utils/backup";
import { useRef } from "react";

import type { ChangeEvent } from "react";
import type { CollectionState } from "@/types";

type Props = {
  collection: CollectionState;
  onImport: (state: CollectionState) => void;
};

const BUTTON_CLASS =
  "px-2.5 py-1 rounded-md border border-green-400 text-xs text-green-50 hover:bg-green-700 transition-colors";

export function BackupControls({ collection, onImport }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const blob = new Blob([serializeBackup(collection)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pikmindex-${new Date().toLocaleDateString("sv-SE")}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const imported = parseBackup(await file.text(), collection.version);
      const confirmed = window.confirm(
        `匯入會取代目前的收藏紀錄。\n\n目前：${countCollected(collection)} 個已收集\n匯入檔：${countCollected(imported)} 個已收集\n\n確定要取代嗎？`,
      );
      if (confirmed) onImport(imported);
    } catch {
      window.alert("無法匯入：這不是有效的收藏備份檔。目前的收藏沒有變動。");
    } finally {
      // Lets the same file be selected again.
      input.value = "";
    }
  }

  return (
    <div className="flex gap-2">
      <button type="button" onClick={handleExport} className={BUTTON_CLASS}>
        匯出
      </button>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={BUTTON_CLASS}
      >
        匯入
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFile}
        className="hidden"
        aria-label="選擇收藏備份檔"
      />
    </div>
  );
}
