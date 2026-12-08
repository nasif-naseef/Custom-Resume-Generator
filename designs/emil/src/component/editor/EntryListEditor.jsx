import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Field from "./Field";
import SectionHead from "./SectionHead";
import { Icon } from "../icons";
import { EASE_OUT, canAnimate, flip, fromKeyboard, reducedMotion } from "../../motion/motion";

function renderField(field, entry, onChange) {
  if (field.row) {
    return (
      <div className="row-2" key={field.row.map((f) => f.key).join("-")}>
        {field.row.map((f) => renderField(f, entry, onChange))}
      </div>
    );
  }
  const { key, ...props } = field;
  return <Field key={key} {...props} value={entry[key]} onChange={(v) => onChange(key, v)} />;
}

const pad = (n) => String(n).padStart(2, "0");

// Generic editor for a list of entries (experience, education, projects, certificates).
//
// Entries are keyed by position, so after a move or a removal each card's DOM
// node shows different content. FLIP makes that legible: we note where every
// card was, let React re-render, then slide each card from where its content
// used to be. Nothing animates when the action came from the keyboard.
function EntryListEditor({ config, entries, onChange, onAdd, onRemove, onMove }) {
  const cards = useRef([]);
  const pending = useRef(null); // { pairs: [[newIndex, oldTop]], options, focus }
  const removing = useRef(false);
  const [fresh, setFresh] = useState(-1); // index of a card just added with the pointer

  const tops = () => cards.current.map((el) => el?.getBoundingClientRect().top);

  useLayoutEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    if (p.animate) flip(p.pairs.map(([i, top]) => [cards.current[i], top]), p.options);
    p.focus?.();
  });

  const move = (index, step, e) => {
    const to = index + step;
    const before = tops();
    pending.current = {
      animate: !fromKeyboard(e),
      // The moved card travels; its neighbour makes way.
      pairs: [[index, before[to]], [to, before[index]]],
      options: { duration: 260 },
      // Focus follows the entry, so pressing again keeps moving the same one.
      focus: () => {
        const card = cards.current[to];
        const same = card?.querySelector(`[data-move="${step}"]`);
        (same && !same.disabled ? same : card?.querySelector("[data-move]:not(:disabled)"))?.focus();
      },
    };
    onMove(index, step);
  };

  const remove = (index, e) => {
    if (removing.current) return;
    const el = cards.current[index];
    const commit = () => {
      const before = tops();
      // Cards below close the gap: content from card k now lives in card k - 1.
      pending.current = {
        animate: true,
        pairs: entries.slice(index + 1).map((_, k) => [index + k, before[index + k + 1]]),
        options: { duration: 220, easing: EASE_OUT },
      };
      flushSync(() => onRemove(index));
    };
    if (fromKeyboard(e) || !canAnimate(el) || entries.length === 1) {
      commit();
      return;
    }
    // Exit is quicker than the entrance (150ms vs 240ms) and never goes to nothing.
    removing.current = true;
    const exit = el.animate(
      reducedMotion()
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.98)" }],
      { duration: 150, easing: EASE_OUT, fill: "forwards" }
    );
    const done = () => {
      commit();
      exit.cancel();
      removing.current = false;
    };
    exit.finished.then(done, done);
  };

  const add = (e) => {
    const index = entries.length;
    setFresh(fromKeyboard(e) ? -1 : index);
    pending.current = { animate: false, pairs: [], focus: () => cards.current[index]?.querySelector("input, textarea")?.focus() };
    onAdd();
  };

  return (
    <>
      <SectionHead title={config.title} hint={config.hint} />
      <div className="stack entries">
        {entries.map((entry, index) => {
          const title = entry[config.titleKey];
          return (
            <section
              className={index === fresh ? "entry is-fresh" : "entry"}
              key={index}
              ref={(el) => (cards.current[index] = el)}
              aria-label={`${config.noun} ${index + 1}`}
            >
              <div className="entry-head">
                <span className="entry-index">{pad(index + 1)}</span>
                <span className={title ? "entry-title" : "entry-title is-empty"}>
                  {title || `New ${config.noun}`}
                </span>
                <div className="entry-actions">
                  {entries.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move ${config.noun} ${index + 1} up`}
                        data-tip="Move up"
                        data-move="-1"
                        disabled={index === 0}
                        onClick={(e) => move(index, -1, e)}
                      >
                        <Icon name="up" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move ${config.noun} ${index + 1} down`}
                        data-tip="Move down"
                        data-move="1"
                        disabled={index === entries.length - 1}
                        onClick={(e) => move(index, 1, e)}
                      >
                        <Icon name="down" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    aria-label={`Remove ${config.noun} ${index + 1}`}
                    data-tip="Remove"
                    onClick={(e) => remove(index, e)}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              </div>
              <div className="stack">
                {config.fields.map((field) => renderField(field, entry, (key, value) => onChange(index, key, value)))}
              </div>
            </section>
          );
        })}
        <button type="button" className="btn btn-add" onClick={add}>
          <Icon name="plus" />
          Add {config.noun}
        </button>
      </div>
    </>
  );
}

export default EntryListEditor;
