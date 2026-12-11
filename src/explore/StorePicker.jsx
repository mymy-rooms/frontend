import { useEffect, useMemo, useRef, useState } from "react";

export const NEW = "new";

export default function StorePicker({
  stores,
  value,
  onChange,
  disabled,
  onNewKeyword,
}) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const rootRef = useRef(null);

  const selected = stores.find((s) => String(s.storeId) === String(value));

  const filtered = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    if (!k) return stores;
    return stores.filter((s) =>
      `${s.storeName} ${s.location ?? ""}`.toLowerCase().includes(k),
    );
  }, [stores, keyword]);

  useEffect(() => {
    if (!open) return;
    const handle = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const choose = (id) => {
    onChange(id);
    setOpen(false);
    setKeyword("");
  };

  const chooseNew = () => {
    onNewKeyword?.(keyword.trim());
    choose(NEW);
  };

  return (
    <div className="store-picker" ref={rootRef}>
      <button
        type="button"
        className={`store-picker__trigger ${open ? "is-open" : ""}`}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {value === NEW ? (
          <span>+ 새 매장 추가</span>
        ) : selected ? (
          <span className="store-picker__value">
            <strong>{selected.storeName}</strong>
            {selected.location && <small>{selected.location}</small>}
          </span>
        ) : (
          <span className="store-picker__placeholder">
            매장을 선택해 주세요
          </span>
        )}
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="store-picker__panel">
          <input
            autoFocus
            className="store-picker__search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "Enter") e.preventDefault();
            }}
            placeholder="매장명, 지역으로 검색"
          />
          <ul className="store-picker__list" role="listbox">
            {filtered.map((s) => (
              <li key={s.storeId}>
                <button
                  type="button"
                  role="option"
                  aria-selected={String(s.storeId) === String(value)}
                  className={
                    String(s.storeId) === String(value) ? "is-selected" : ""
                  }
                  onClick={() => choose(s.storeId)}
                >
                  <strong>{s.storeName}</strong>
                  {s.location && <small>{s.location}</small>}
                </button>
              </li>
            ))}
            {!filtered.length && (
              <li className="store-picker__empty">
                {keyword
                  ? `"${keyword}" 검색 결과가 없어요.`
                  : "등록된 매장이 없어요."}
              </li>
            )}
          </ul>
          <button
            type="button"
            className="store-picker__new"
            onClick={chooseNew}
          >
            {keyword.trim()
              ? `+ "${keyword.trim()}" 새 매장으로 추가`
              : "+ 새 매장 추가"}
          </button>
        </div>
      )}
    </div>
  );
}
