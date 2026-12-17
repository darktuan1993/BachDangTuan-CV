import React, { useRef, useEffect } from "react";
import { useCV } from "../../context/CVContext";

function EditableText({
    value,
    onChange,
    multiline = false,
    placeholder = "",
    className = "",
    style = {},
    displayValue,
    as: Tag = "span",
}) {
    const { isEditMode } = useCV();
    const textareaRef = useRef(null);

    useEffect(() => {
        if (isEditMode && multiline && textareaRef.current) {
            const el = textareaRef.current;
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
        }
    }, [value, isEditMode, multiline]);

    if (!isEditMode) {
        return (
            <Tag className={className} style={style}>
                {displayValue !== undefined ? displayValue : value}
            </Tag>
        );
    }

    if (multiline) {
        return (
            <textarea
                ref={textareaRef}
                className={`cv-editable-input cv-editable-textarea ${className}`}
                style={style}
                value={value || ""}
                placeholder={placeholder}
                rows={1}
                onChange={(e) => onChange(e.target.value)}
            />
        );
    }

    return (
        <input
            type="text"
            className={`cv-editable-input ${className}`}
            style={style}
            value={value || ""}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
        />
    );
}

export default EditableText;
