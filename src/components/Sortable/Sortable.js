import { useEffect, useRef, useState } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { LuGripVertical } from "react-icons/lu";
import "./Sortable.css";

function Item({ item, name, className, locked, onDrop, onStep, children }) {
  const controls = useDragControls();

  const press = (event) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    onStep(item, step);
  };

  return (
    <Reorder.Item
      value={item}
      className={className}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      whileDrag={{ scale: 1.02, zIndex: 5 }}
    >
      {!locked && (
        <button
          type="button"
          className="grip"
          aria-label={`Move ${name}. Use the up and down arrows.`}
          title="Drag to move"
          onPointerDown={(event) => controls.start(event)}
          onKeyDown={press}
        >
          <LuGripVertical aria-hidden="true" />
        </button>
      )}
      {children}
    </Reorder.Item>
  );
}

function Sortable({ items, name, className = "", itemClass, locked, onSort, children }) {
  const [list, setList] = useState(items);
  const current = useRef(items);

  useEffect(() => {
    current.current = items;
    setList(items);
  }, [items]);

  const change = (next) => {
    current.current = next;
    setList(next);
  };

  const step = (item, by) => {
    const from = current.current.indexOf(item);
    const to = from + by;
    if (to < 0 || to >= current.current.length) return;
    const next = [...current.current];
    next.splice(to, 0, next.splice(from, 1)[0]);
    change(next);
    onSort(next);
  };

  const drop = () => {
    if (current.current.some((item, i) => item !== items[i])) onSort(current.current);
  };

  return (
    <Reorder.Group as="ul" axis="y" values={list} onReorder={change} className={`sortable ${className}`}>
      {list.map((item, i) => (
        <Item
          key={item.id}
          item={item}
          name={name(item)}
          className={typeof itemClass === "function" ? itemClass(item, i) : itemClass}
          locked={locked}
          onDrop={drop}
          onStep={step}
        >
          {children(item, i)}
        </Item>
      ))}
    </Reorder.Group>
  );
}

export default Sortable;
