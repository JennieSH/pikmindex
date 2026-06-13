import { NavSection } from "@/components/FloatingButton/NavSection";
import { Icon } from "@iconify/react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import type { CollectionState, Definition } from "@/types";
type Tab = "regular" | "special";

type Props = {
  definitions: Definition[];
  collection: CollectionState;
};

export function CategoryNav({ definitions, collection }: Props) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("regular");
  const navigate = useNavigate();
  const { hash } = useLocation();
  const initialHash = useRef(hash);
  const hasScrolled = useRef(false);

  useEffect(() => {
    if (hasScrolled.current || definitions.length === 0) return;
    const id = initialHash.current.slice(1);
    if (!id) return;
    hasScrolled.current = true;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, [definitions]);

  function scrollToCategory(id: string) {
    navigate(`#${id}`);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
      )}
      <div className="fixed bottom-12 right-4 z-30">
        {open && (
          <div className="absolute bottom-full mb-3 right-0 w-72 bg-white rounded-2xl border border-green-200 shadow-lg overflow-hidden">
            <div className="flex border-b border-green-100">
              {(["regular", "special"] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                    activeTab === tab
                      ? "text-green-700 border-b-2 border-green-600"
                      : "text-text-muted hover:text-text-secondary"
                  }`}
                >
                  {tab === "regular" ? "地點" : "特殊"}
                </button>
              ))}
            </div>
            <div className="max-h-120 overflow-y-auto">
              <NavSection
                definitions={definitions.filter(
                  (d) => d.category.type === activeTab,
                )}
                collection={collection}
                onSelect={scrollToCategory}
                variant={activeTab === "special" ? "chips" : "icons"}
              />
            </div>
          </div>
        )}
        <button
          onClick={() => setOpen((v) => !v)}
          className="w-10 h-10 bg-green-700 text-white rounded-full shadow-md flex items-center justify-center hover:bg-green-500 transition-colors"
          aria-label="類型導覽"
        >
          <Icon icon="mdi:view-grid" className="w-5 h-5" />
        </button>
      </div>
    </>
  );
}
