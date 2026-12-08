"use client";

import React, { useEffect, useRef } from "react";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  RemoveFormatting,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write detailed internship guidelines, submission expectations, coding standards, and evaluation criteria...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || "";
    }
  }, [value]);

  const execCmd = (command: string, arg?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    onChange(el.innerHTML);
  };

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs focus-within:ring-3 focus-within:ring-sky-500/20 focus-within:border-sky-500 transition-all">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200/80 bg-slate-50/90 px-2.5 py-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          title="Section Heading"
          onClick={() => execCmd("formatBlock", "h2")}
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          title="Subheading"
          onClick={() => execCmd("formatBlock", "h3")}
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        <div className="h-4 w-px bg-sky-200 mx-1" />
        <Button
          type="button"
          size="sm"
          variant="ghost"
          title="Bold"
          onClick={() => execCmd("bold")}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          title="Italic"
          onClick={() => execCmd("italic")}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <div className="h-4 w-px bg-sky-200 mx-1" />
        <Button
          type="button"
          size="sm"
          variant="ghost"
          title="Bullet List"
          onClick={() => execCmd("insertUnorderedList")}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          title="Numbered List"
          onClick={() => execCmd("insertOrderedList")}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          title="Clear Formatting"
          onClick={() => execCmd("removeFormat")}
        >
          <RemoveFormatting className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative">
        {(!value || value === "<br>" || value === "<p><br></p>") && (
          <p className="pointer-events-none absolute top-3.5 left-4 text-sm text-slate-400">
            {placeholder}
          </p>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
          className="min-h-[240px] max-h-[420px] overflow-y-auto px-4 py-3.5 text-sm text-slate-800 outline-none [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#0B2545] [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-sky-800 [&_h3]:mt-2.5 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-0.5 [&_p]:my-1.5"
        />
      </div>
    </div>
  );
}
