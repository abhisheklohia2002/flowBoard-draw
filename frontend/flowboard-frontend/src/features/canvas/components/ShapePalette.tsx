import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Shapes, Workflow } from "lucide-react";
import { SHAPES, type ShapeCategory, type ShapeDefinition } from "../config/shapes";

import { Button } from "@/components/ui/button";
import { NODE_COLORS, type NodeColor } from "../config/colors";

interface ShapePaletteProps {
  selectedColor: NodeColor;
  onColorChange: (color: NodeColor) => void;
  onAddShape: (shape: ShapeDefinition) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function ShapePreview({
  shape,
  selectedColor,
}: {
  shape: ShapeDefinition;
  selectedColor: NodeColor;
}) {
  const Icon = shape.icon;
  const style: React.CSSProperties = {
    backgroundColor: selectedColor.bg,
    borderColor: selectedColor.border,
    color: selectedColor.text,
  };

  if (shape.type === "circle") {
    return <div className="h-9 w-9 rounded-full border" style={style} />;
  }

  if (shape.type === "diamond") {
    return (
      <div className="flex h-10 w-10 items-center justify-center">
        <div className="h-7 w-7 rotate-45 border" style={style} />
      </div>
    );
  }

  if (shape.type === "triangle") {
    return (
      <div
        className="h-0 w-0 border-x-[18px] border-b-[32px] border-x-transparent"
        style={{
          borderBottomColor: selectedColor.border,
        }}
      />
    );
  }

  if (shape.type === "database") {
    return (
      <div
        className="flex h-8 w-12 items-center justify-center rounded-[18px] border text-[10px] font-semibold"
        style={style}
      >
        DB
      </div>
    );
  }

  if (shape.type === "rounded" || shape.type === "service") {
    return (
      <div
        className="flex h-8 w-12 items-center justify-center rounded-xl border"
        style={style}
      />
    );
  }

  if (shape.type === "api") {
    return (
      <div
        className="flex h-8 w-12 items-center justify-center rounded-lg border text-[9px] font-semibold"
        style={style}
      >
        API
      </div>
    );
  }

  if (shape.type === "queue") {
    return (
      <div className="flex items-center">
        <div className="h-7 w-4 rounded-l-md border" style={style} />
        <div className="-ml-1 h-7 w-4 border" style={style} />
        <div className="-ml-1 h-7 w-4 rounded-r-md border" style={style} />
      </div>
    );
  }

  if (shape.type === "process") {
    return (
      <div
        className="flex h-8 w-12 items-center justify-center rounded-md border"
        style={style}
      >
        <Workflow className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div
      className="flex h-8 w-12 items-center justify-center rounded-md border"
      style={style}
    >
      <Icon className="h-4 w-4" />
    </div>
  );
}

export function ShapePalette({
  selectedColor,
  onColorChange,
  onAddShape,
  open,
  onOpenChange,
}: ShapePaletteProps) {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ShapeCategory>("Basic");
  const categories: ShapeCategory[] = ["Basic", "Application", "Data", "Messaging", "Infrastructure", "Cloud"];
  const paletteOpen = open ?? isOpen;
  const setPaletteOpen = (next: boolean) => { setIsOpen(next); onOpenChange?.(next); };

  const filteredShapes = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return SHAPES.filter((shape) => shape.category === activeCategory);

    return SHAPES.filter((shape) => {
      return (
        shape.label.toLowerCase().includes(query) ||
        shape.category.toLowerCase().includes(query) ||
        shape.type.toLowerCase().includes(query)
      );
    });
  }, [activeCategory, search]);

  const groupedShapes = useMemo(() => {
    return filteredShapes.reduce<Record<string, ShapeDefinition[]>>(
      (acc, shape) => {
        if (!acc[shape.category]) {
          acc[shape.category] = [];
        }

        acc[shape.category].push(shape);
        return acc;
      },
      {},
    );
  }, [filteredShapes]);

  if (!paletteOpen) {
    return (
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="absolute bottom-4 left-4 z-40 flex h-11 items-center gap-2 rounded-xl border border-[#263142] bg-[#151B26]/95 px-3 text-sm font-medium text-slate-200 shadow-xl backdrop-blur transition hover:bg-[#192334] hover:text-white md:bottom-auto md:left-4 md:top-20"
        title="Open shape library"
      >
        <Shapes className="h-5 w-5 text-indigo-300" />
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </button>
    );
  }

  return (
    <>
      <button type="button" aria-label="Close shape library" onClick={() => setPaletteOpen(false)} className="fixed inset-0 z-20 bg-black/40 backdrop-blur-[2px] md:hidden" />
      <div className="fixed bottom-0 left-0 right-0 z-30 flex max-h-[70dvh] w-full flex-col rounded-t-3xl border-t border-[#263142] bg-[#121923]/98 shadow-2xl backdrop-blur md:absolute md:bottom-auto md:left-4 md:right-auto md:top-20 md:max-h-[calc(100%-6rem)] md:w-64 md:rounded-2xl md:border md:border-[#263142]">
      <div className="border-b border-[#263142] p-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-600 md:hidden" />
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
            <Shapes className="h-4 w-4" />
            Shape Library
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(false)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-[#192334] hover:text-white"
            title="Close shape library"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shape..."
            className="h-9 w-full rounded-xl border border-[#263142] bg-[#0F1620] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-400"
          />
        </div>
      </div>

      <div className="scrollbar-hide flex gap-1 overflow-x-auto border-b border-[#263142] px-3 py-2">
        {categories.map((category) => (
          <button key={category} type="button" onClick={() => { setActiveCategory(category); setSearch(""); }} className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${activeCategory === category ? "bg-indigo-500/10 text-indigo-300" : "text-slate-500 hover:bg-[#192334] hover:text-slate-300"}`}>
            {category === "Application" ? "App" : category === "Infrastructure" ? "Infra" : category}
          </button>
        ))}
      </div>

      <div className="border-b border-[#263142] p-3">
        <p className="mb-2 text-xs font-medium text-slate-400">Color</p>

        <div className="grid grid-cols-6 gap-2">
          {NODE_COLORS.map((color) => {
            const active =
              selectedColor.bg === color.bg &&
              selectedColor.border === color.border;

            return (
              <button
                key={color.name}
                type="button"
                title={color.name}
                onClick={() => onColorChange(color)}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  active
                    ? "scale-110 border-white"
                    : "border-white/20 hover:scale-105"
                }`}
                style={{
                  backgroundColor: color.bg,
                  boxShadow: `0 0 0 2px ${color.border}`,
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="scrollbar-hide flex-1 space-y-4 overflow-y-auto p-3">
        {Object.entries(groupedShapes).map(([category, shapes]) => (
          <div key={category}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {category}
            </p>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-2">
              {shapes.map((shape) => {
                return (
                  <Button
                    key={shape.type}
                    type="button"
                    variant="outline"
                    className="h-20 min-h-11 flex-col gap-1.5 rounded-xl border-[#263142] bg-[#151E2B] px-1.5 text-slate-100 hover:border-indigo-500/50 hover:bg-[#1B2636]"
                    onClick={() => onAddShape(shape)}
                  >
                    <ShapePreview shape={shape} selectedColor={selectedColor} />

                    <span className="max-w-full truncate text-[11px]">{shape.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        ))}

        {filteredShapes.length === 0 && (
          <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
            No shape found.
          </div>
        )}
      </div>
      </div>
    </>
  );
}
