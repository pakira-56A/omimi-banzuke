"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { SearchIcon } from "lucide-react";
import { NewPostLink } from "@/components/post/new-post-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HEADER, PAGE_DATA, SEARCH_EMPTY_MESSAGE, SEARCH_NEW_POST_LABEL } from "@/lib/constants";
import { matchesSearch, normalizeForSearch } from "@/lib/search-text";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// channel は YouTube の動画の投稿者名（チャンネル名）。まだ取れていない曲には無い
export type Suggestion = { id: string; title: string; postedBy: string; channel?: string };

const MAX_SUGGESTIONS = 8;

// titles は、サーバーが取っている途中の全投稿。取れなかったときは null が届く
export function HeaderSearch({ titles }: { titles: Promise<Suggestion[] | null> }) {
  // undefined は、まだ届いていない
  const [songs, setSongs] = useState<Suggestion[] | null>();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const router = useRouter();
  const [retrying, startRetry] = useTransition();

  const key = normalizeForSearch(value);
  const hits = key && songs
    ? songs
        .filter((song) => matchesSearch([song.title, song.postedBy, song.channel], key))
        .slice(0, MAX_SUGGESTIONS)
    : [];
  const showList = open && key !== "";

  useEffect(() => {
    let cancelled = false;
    titles.then(
      (loaded) => !cancelled && setSongs(loaded),
      () => !cancelled && setSongs(null),
    );
    return () => {
      cancelled = true;
    };
  }, [titles]);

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

  // Enter と虫眼鏡の動き。矢印で選んだ候補があればその曲へ、選んでなくて候補が1件だけならその曲へ移る。
  // 候補が2件以上（または無い）ときは移らず、候補の欄を開いたままにする
  const submit = () => {
    const picked = showList && active >= 0 ? hits[active] : hits.length === 1 ? hits[0] : undefined;
    if (picked) choose(picked);
    else setOpen(true);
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
    } else if (event.key === "Enter") {
      event.preventDefault();
      submit();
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
        // 虫眼鏡は Enter と同じ動き
        onClick={submit} data-tip-below className={cn(UI_STYLES.headerButton, UI_STYLES.searchButton, "shrink-0")}>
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
          ) : songs === null && !retrying ? (
            <div id={listId} className={UI_STYLES.suggestStatus}>
              <p>{PAGE_DATA.errorTitle}</p>
              {/* ヘッダーは画面を移っても取り直されないので、ここから取り直せるようにする */}
              <Button type="button" className={UI_STYLES.newPostButton} onClick={() => startRetry(() => router.refresh())}>
                {PAGE_DATA.retry}
              </Button>
            </div>
          ) : !songs ? (
            <p id={listId} className={UI_STYLES.suggestStatus}>{PAGE_DATA.loading}</p>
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
