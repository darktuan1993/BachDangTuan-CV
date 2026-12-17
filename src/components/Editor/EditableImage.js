import React, { useRef } from "react";
import { useCV } from "../../context/CVContext";

const resizeImageToDataUrl = (file, maxSize = 360) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                let { width, height } = img;
                if (width > maxSize || height > maxSize) {
                    if (width > height) {
                        height = Math.round((height * maxSize) / width);
                        width = maxSize;
                    } else {
                        width = Math.round((width * maxSize) / height);
                        height = maxSize;
                    }
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/png", 0.9));
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

function EditableImage({ src, alt, onChange, className = "", width, height, style = {}, maxSize = 360 }) {
    const { isEditMode } = useCV();
    const inputRef = useRef(null);

    const handleFileChange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            const dataUrl = await resizeImageToDataUrl(file, maxSize);
            onChange(dataUrl);
        } catch (err) {
            console.error("Failed to load image:", err);
        } finally {
            e.target.value = "";
        }
    };

    if (!isEditMode) {
        return <img src={src} alt={alt} className={className} width={width} height={height} style={style} />;
    }

    return (
        <div
            className="cv-editable-image-wrapper"
            title="Click để đổi ảnh"
            onClick={() => inputRef.current && inputRef.current.click()}
        >
            <img src={src} alt={alt} className={className} width={width} height={height} style={style} />
            <span className="cv-editable-image-overlay">
                <i className="bx bx-camera" />
            </span>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileChange}
            />
        </div>
    );
}

export default EditableImage;
