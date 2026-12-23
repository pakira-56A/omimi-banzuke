"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { SearchIcon } from "lucide-react";
import { NewPostLink } from "@/components/post/new-post-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HEADER, SEARCH_EMPTY_MESSAGE, SEARCH_NEW_POST_LABEL } from "@/lib/constants";
import { normalizeForSearch } from "@/lib/search-text";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Suggestion = { id: string; title: string; postedBy: string };

const MAX_SUGGESTIONS = 8;

export function HeaderSearch({ titles }: { titles: Suggestion[] }) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const router = useRouter();

  const key = normalizeForSearch(value);
  const hits = key
    ? titles
        .filter((song) => normalizeForSearch(`${song.title}${song.postedBy}`).includes(key))
        .slice(0, MAX_SUGGESTIONS)
    : [];
  const showList = open && key !== "";

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // 候補を選んだら、その曲の詳細へ移る
  const choose = (song: Suggestion) => {
    setValue(song.title);
    setOpen(false);
    setActive(-1);
    router.push(`/songs/${song.id}`);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "ArrowDown" && hits.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index + 1) % hits.length);
    } else if (event.key === "ArrowUp" && hits.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index <= 0 ? hits.length - 1 : index - 1));
    } else if (event.key === "Enter" && hits.length > 0) {
      // 矢印で選んだ候補、選んでなければ一つ目の候補へ（虫眼鏡と同じ）
      event.preventDefault();
      choose(hits[active >= 0 ? active : 0]);
    }
  };

  return (
    <div ref={rootRef} role="search" className={UI_STYLES.searchRoot}>
      <Input
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        placeholder={HEADER.searchPlaceholder}
        aria-label={HEADER.searchLabel}
        className={UI_STYLES.searchInput}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <Button
        type="button"
        aria-label={HEADER.searchButton}
        // 虫眼鏡は、一つ目の候補の詳細へ移る（候補が無ければ候補の欄を開く）
        onClick={() => (hits[0] ? choose(hits[0]) : setOpen(true))} data-tip-below className={cn(UI_STYLES.headerButton, UI_STYLES.searchButton, "shrink-0")}>
        <SearchIcon className="size-5" />
      </Button>
      {showList && (
        <div className={UI_STYLES.suggestList}>
          {hits.length > 0 ? (
            <ul id={listId} role="listbox" aria-label={HEADER.suggestLabel}>
              {hits.map((song, index) => (
                <li
                  key={song.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  className={UI_STYLES.suggestItem}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(song)}
                >
                  {song.title}
                </li>
              ))}
            </ul>
          ) : (
            <div id={listId}>
              <p className={UI_STYLES.suggestEmpty}>{SEARCH_EMPTY_MESSAGE}</p>
              <NewPostLink>{SEARCH_NEW_POST_LABEL}</NewPostLink>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
