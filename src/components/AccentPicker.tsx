"use client";

import { useState } from "react";
import { ACCENT_PALETTES } from "@/lib/brand";

export function AccentPicker({ value }: { value: string }) {
  const [color, setColor] = useState(value);
  return (
    <div className="form">
      <input type="hidden" name="accent_color" value={color} />
      <div className="palette-grid" role="list">
        {ACCENT_PALETTES.map((palette) => (
          <button
            key={palette.id}
            type="button"
            className="palette-option"
            aria-pressed={color.toLowerCase() === palette.color}
            onClick={() => setColor(palette.color)}
          >
            <span className="palette-swatch" style={{ background: palette.color }} />
            {palette.label}
          </button>
        ))}
      </div>
      <label>
        Color personalizado
        <input
          type="color"
          value={color}
          onChange={(event) => setColor(event.target.value)}
          aria-label="Selector de color de marca"
        />
      </label>
    </div>
  );
}
