import { useEffect, useMemo, useRef, useState } from "react";
import { sortOptionsByLabel } from "../utils/sort";

const VIRTUAL_ROW_HEIGHT = 52;
const VIRTUAL_OVERSCAN = 4;

function normalize(value) {
  return (value || "").trim().toLowerCase();
}

function toggleMultiSelectValue(currentValue, optionValue) {
  const token = String(optionValue || "").trim();
  if (!token) return currentValue || "";
  const parts = String(currentValue || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const exists = parts.some((part) => normalize(part) === normalize(token));
  if (exists) {
    return parts.filter((part) => normalize(part) !== normalize(token)).join(", ");
  }
  return [...parts, token].join(", ");
}

function AutocompleteInput({
  label,
  value,
  onChange,
  onSelect,
  onAddNew,
  addNewLabel,
  options,
  placeholder,
  error,
  helperText,
  multiline = false,
  multiSelect = false,
  inputClassName = "",
}) {
  const [open, setOpen] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const listRef = useRef(null);
  const sortedOptions = useMemo(() => sortOptionsByLabel(options), [options]);

  const trimmedValue = (value || "").trim();

  const selectedTokenSet = useMemo(() => {
    if (!multiSelect) return new Set();
    return new Set(
      String(value || "")
        .split(",")
        .map((part) => normalize(part))
        .filter(Boolean)
    );
  }, [multiSelect, value]);

  const filteredOptions = useMemo(() => {
    const rawQuery = multiSelect ? String(value || "").split(",").pop() : value;
    const query = normalize(rawQuery);
    if (!query) {
      return sortedOptions;
    }

    return sortedOptions.filter(
      (item) =>
        normalize(item.label).includes(query) || normalize(item.helperText).includes(query)
    );
  }, [multiSelect, sortedOptions, value]);

  const hasExactMatch = useMemo(() => {
    if (!trimmedValue) return false;
    const query = normalize(trimmedValue);
    return sortedOptions.some((item) => normalize(item.label) === query);
  }, [sortedOptions, trimmedValue]);

  const showAddNew = Boolean(onAddNew && trimmedValue && !hasExactMatch);

  useEffect(() => {
    if (!open) {
      setScrollTop(0);
      return;
    }

    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
    setScrollTop(0);
  }, [open, value]);

  const totalHeight = filteredOptions.length * VIRTUAL_ROW_HEIGHT;
  const viewportHeight = Math.min(208, totalHeight);
  const startIndex = Math.max(0, Math.floor(scrollTop / VIRTUAL_ROW_HEIGHT) - VIRTUAL_OVERSCAN);
  const visibleCount = Math.ceil(viewportHeight / VIRTUAL_ROW_HEIGHT) + VIRTUAL_OVERSCAN * 2;
  const endIndex = Math.min(filteredOptions.length, startIndex + visibleCount);
  const visibleOptions = filteredOptions.slice(startIndex, endIndex);

  const shouldRenderDropdown = open && (filteredOptions.length > 0 || showAddNew);

  return (
    <label className="block">
      <span className="mb-1 block text-sm muted-text">{label}</span>
      <div className="relative">
        {multiline ? (
          <textarea
            className={`form-input ${inputClassName}`.trim()}
            value={value}
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              onChange(event.target.value);
              setOpen(true);
            }}
            onBlur={() => {
              setTimeout(() => setOpen(false), 150);
            }}
          />
        ) : (
          <input
            className={`form-input ${inputClassName}`.trim()}
            value={value}
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              onChange(event.target.value);
              setOpen(true);
            }}
            onBlur={() => {
              setTimeout(() => setOpen(false), 150);
            }}
            autoComplete="off"
          />
        )}

        {shouldRenderDropdown ? (
          <div
            ref={listRef}
            className="absolute left-0 right-0 top-[calc(100%-1px)] z-40 mt-0 max-h-60 overflow-auto rounded-b-lg border border-border bg-surface shadow-xl"
            onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          >
            {showAddNew && (
              <button
                type="button"
                className="sticky top-0 z-10 flex w-full items-center gap-2 border-b border-border bg-primary/10 px-3 py-2.5 text-left text-xs font-semibold text-primary transition hover:bg-primary/20"
                onMouseDown={(event) => {
                  event.preventDefault();
                  onAddNew(trimmedValue);
                  setOpen(false);
                }}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  +
                </span>
                <span className="truncate">
                  {addNewLabel ? addNewLabel(trimmedValue) : `Add "${trimmedValue}"`}
                </span>
              </button>
            )}

            {filteredOptions.length > 0 ? (
              <div className="relative" style={{ height: totalHeight || 0 }}>
                {visibleOptions.map((option, index) => {
                  const optionIndex = startIndex + index;
                  const isSelected =
                    multiSelect && selectedTokenSet.has(normalize(option.value ?? option.label));
                  return (
                    <button
                      key={`${option.value}-${option.label}`}
                      type="button"
                      className={`absolute left-0 right-0 flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-bg ${
                        isSelected ? "bg-accent/10 font-medium text-accent" : ""
                      }`}
                      style={{
                        top: optionIndex * VIRTUAL_ROW_HEIGHT,
                        height: VIRTUAL_ROW_HEIGHT,
                      }}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        if (multiSelect) {
                          onChange(toggleMultiSelectValue(value, option.value ?? option.label));
                        } else {
                          onSelect(option);
                          setOpen(false);
                        }
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-sm">{option.label}</span>
                        {option.helperText ? (
                          <span className="mt-0.5 block truncate text-xs muted-text">{option.helperText}</span>
                        ) : null}
                      </div>
                      {isSelected ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : !showAddNew ? (
              <div className="px-3 py-3 text-center text-xs muted-text">No matches found</div>
            ) : null}
          </div>
        ) : null}
      </div>
      {!error && helperText ? <p className="mt-1 text-xs muted-text">{helperText}</p> : null}
      {error ? <p className="mt-1 text-sm text-red-500">{error}</p> : null}
    </label>
  );
}

export default AutocompleteInput;
