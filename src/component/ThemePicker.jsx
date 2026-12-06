import { useState } from "react";
import Popover from "@mui/material/Popover";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";

const FONTS = [
  "Arial", "Brush Script MT", "Comic Sans MS", "Courier New", "Futura", "Garamond",
  "Georgia", "Helvetica", "Javanese Text", "Lucida Bright", "Lucida Sans",
  "Lucida Sans Typewriter", "Segoe UI", "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana",
];

const gradient = (a, b) => `linear-gradient(45deg, ${a}, ${b})`;

function ThemePicker({ theme, onChoosePalette, onSavePalette, onFontChange }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [newPrimary, setNewPrimary] = useState("#34678c");
  const [newSecondary, setNewSecondary] = useState("#f26464");

  const open = (e) => setAnchorEl(e.currentTarget);
  const close = () => setAnchorEl(null);
  const choose = (index) => {
    onChoosePalette(index);
    close();
  };

  return (
    <div className="theme">
      <h2>Theme</h2>
      <div style={{ background: gradient(theme.primary, theme.secondary) }} onClick={open}></div>
      <button className="pick-theme-button" onClick={open} style={{ marginLeft: "20px" }}>
        Pick Theme
      </button>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        onClose={close}
      >
        <Card sx={{ minWidth: 275 }}>
          <CardContent>
            <h3 style={{ display: "flex", marginTop: "4px" }}>Palette</h3>
            <div style={{ display: "flex", marginTop: "4px" }}>
              {theme.palette.map(([a, b], index) => (
                <div
                  key={index}
                  role="button"
                  tabIndex={0}
                  aria-label={`Palette ${index + 1}`}
                  aria-pressed={index === theme.activeIndex}
                  className={index === theme.activeIndex ? "combo colors-active colors" : "combo colors"}
                  onClick={() => choose(index)}
                  onKeyDown={(e) => e.key === "Enter" && choose(index)}
                  style={{ background: gradient(a, b) }}
                ></div>
              ))}
            </div>
            <h3 style={{ marginTop: "4px" }}>Create New</h3>
            <div className="colors" style={{ background: gradient(newPrimary, newSecondary) }}></div>
            <div>
              <label>
                Primary <input type="color" value={newPrimary} onChange={(e) => setNewPrimary(e.target.value)} />
              </label>{" "}
              <label>
                Secondary{" "}
                <input type="color" value={newSecondary} onChange={(e) => setNewSecondary(e.target.value)} />
              </label>
            </div>
            <div className="fontpicker-div">
              <div className="fontpicker-label">Font</div>
              <Select
                value={theme.fontFamily}
                variant="standard"
                onChange={(e) => onFontChange(e.target.value)}
                className="fontpicker"
                autoWidth
              >
                {FONTS.map((font) => (
                  <MenuItem value={font} key={font}>
                    {font}
                  </MenuItem>
                ))}
              </Select>
            </div>
            <button
              style={{ marginTop: "20px" }}
              onClick={() => onSavePalette([newPrimary, newSecondary])}
              className="save-theme-button"
            >
              Save Theme
            </button>
          </CardContent>
        </Card>
      </Popover>
    </div>
  );
}

export default ThemePicker;
