import { useState } from "react";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import "../Homepage.css";

function DeleteButton({ label, onClick }) {
  return (
    <DeleteIcon
      role="button"
      tabIndex={0}
      aria-hidden={false}
      aria-label={`Remove ${label}`}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
    />
  );
}

// Free-text list editor: type, press Enter (or +) to add, click the bin to remove.
// variant "chips" is used for skills, "list" for achievements.
function TagListEditor({ title, placeholder, items, onAdd, onRemove, variant = "chips" }) {
  const [text, setText] = useState("");
  const add = () => {
    onAdd(text);
    setText("");
  };
  const isList = variant === "list";

  return (
    <div className="form">
      <h1 className="heading">{title}</h1>
      <div className="form">
        <div className="input-box">
          <span className="details">{title}</span>
          <input
            type="text"
            aria-label={title}
            placeholder={placeholder}
            style={isList ? { width: "85%" } : undefined}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <IconButton onClick={add} disabled={text.trim() === ""} aria-label={`Add ${title}`}>
            +
          </IconButton>
        </div>
        <div className="skills-section" style={isList ? { boxShadow: "none", height: "22rem" } : undefined}>
          {items.map((item, index) =>
            isList ? (
              <div className="achivelist" key={index}>
                <p>{item}</p>
                <DeleteButton label={item} onClick={() => onRemove(index)} />
              </div>
            ) : (
              <div key={index}>
                <div>
                  <p className="skill">
                    {item}
                    <DeleteButton label={item} onClick={() => onRemove(index)} />
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default TagListEditor;
