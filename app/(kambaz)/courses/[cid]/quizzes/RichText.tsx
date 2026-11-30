"use client";

import type { FocusEvent, MouseEvent } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

// Quill needs the browser's DOM, so it's only loaded on the client.
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="h-40 rounded border border-neutral-300" />,
});

// No image button and no "image" format, so pasted images are dropped rather
// than inlined as base64. The server takes at most 2 MB per request.
const MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block", "link"],
    ["clean"],
  ],
};
const FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "blockquote",
  "code-block",
  "link",
];

// A WYSIWYG editor that reports its content as HTML. onBlurAction runs when
// focus leaves the editor for something outside it; using its toolbar or its
// link box doesn't count.
export default function RichText({
  id,
  value,
  readOnly = false,
  placeholder,
  onChangeAction: onChange,
  onBlurAction: onBlur,
}: {
  id?: string;
  value: string;
  readOnly?: boolean;
  placeholder?: string;
  onChangeAction: (html: string) => void;
  onBlurAction?: () => void;
}) {
  // A toolbar button would otherwise take focus from the text while it's
  // clicked, which looks like leaving the editor. Quill puts focus back itself.
  const keepFocus = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest(".ql-toolbar")) {
      e.preventDefault();
    }
  };
  const leave = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) onBlur?.();
  };
  return (
    <div
      id={id}
      className="wd-rich-text"
      onMouseDown={keepFocus}
      onBlur={leave}
    >
      <ReactQuill
        theme="snow"
        value={value}
        readOnly={readOnly}
        placeholder={placeholder}
        modules={MODULES}
        formats={FORMATS}
        onChange={(html, _delta, _source, editor) =>
          // An emptied editor still holds "<p><br></p>"; keep that as "".
          onChange(editor.getText().trim() ? html : "")
        }
      />
    </div>
  );
}
