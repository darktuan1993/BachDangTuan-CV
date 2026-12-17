import React from "react";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import { SOCIAL_ICON_OPTIONS } from "../../../../data/defaultCvData";
import EditableText from "../../../Editor/EditableText";

function SocialRS() {
    const chuyenNgonNgu = useTranslate();
    const { cvData, isEditMode, updateListItem, addListItem, removeListItem } = useCV();

    const handleAdd = () => {
        addListItem("social", {
            name: "Tên hiển thị",
            href: "https://",
            icon: "bx bxl-linkedin socialRS__icon",
        });
    };

    return (
        <section className="socialRS sectionRS" id="social">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("social")}</h2>
                {isEditMode && (
                    <button type="button" className="cv-mini-btn cv-mini-btn--add" onClick={handleAdd}>
                        <i className="bx bx-plus" /> Thêm
                    </button>
                )}
            </div>

            <div className="socialRS__container bd-gridRS" style={isEditMode ? { gridTemplateColumns: "1fr" } : undefined}>
                {cvData.social.map((item) =>
                    isEditMode ? (
                        <div key={item.id} className="cv-edit-card">
                            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.35rem" }}>
                                <i className={item.icon} />
                                <select
                                    className="cv-editable-select"
                                    value={item.icon}
                                    onChange={(e) => updateListItem("social", item.id, "icon", e.target.value)}
                                >
                                    {SOCIAL_ICON_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="cv-mini-btn cv-mini-btn--delete"
                                    style={{ marginLeft: "auto" }}
                                    onClick={() => removeListItem("social", item.id)}
                                    title="Xóa liên kết"
                                >
                                    <i className="bx bx-trash" />
                                </button>
                            </div>
                            <EditableText
                                value={item.name}
                                onChange={(val) => updateListItem("social", item.id, "name", val)}
                                placeholder="Tên hiển thị"
                            />
                            <EditableText
                                value={item.href}
                                onChange={(val) => updateListItem("social", item.id, "href", val)}
                                placeholder="https://..."
                                className="cv-editable-url"
                            />
                        </div>
                    ) : (
                        <a
                            key={item.id}
                            href={item.href}
                            target="_blank"
                            rel="noreferrer"
                            className="socialRS__link"
                        >
                            <i className={item.icon} /> {item.name}
                        </a>
                    )
                )}
            </div>
        </section>
    );
}

export default SocialRS;
