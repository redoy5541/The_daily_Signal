"use client";

import { useRef, useState } from "react";
import Art from "@/components/Art";
import { gallery } from "@/lib/restaurant";

export default function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const step = (by: number) => setIndex((i) => (i + by + gallery.length) % gallery.length);
  const current = gallery[index];

  return (
    <>
      <div className="grid gallery">
        {gallery.map((item, i) => (
          <button type="button" className="shot" key={item.title} onClick={() => { setIndex(i); dialog.current?.showModal(); }}>
            <Art kind={item.art} />
            <span>{item.title}</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-label={current.title} onKeyDown={(e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}>
        <Art kind={current.art} label={current.title} />
        <p>{current.title}</p>
        <div className="actions">
          <button type="button" className="btn ghost" onClick={() => step(-1)}>Previous</button>
          <button type="button" className="btn ghost" onClick={() => step(1)}>Next</button>
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}
