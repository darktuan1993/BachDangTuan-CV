import React from "react";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import EditableText from "../../../Editor/EditableText";

function Work() {
    const chuyenNgonNgu = useTranslate();
    const { cvData, isEditMode, updateListItem, addListItem, removeListItem, moveListItem } = useCV();

    const handleAdd = () => {
        addListItem("education", {
            title: "Tên trường / Tổ chức đào tạo",
            course: "Chuyên ngành",
            link: "https://",
            times: "2020-2024",
        });
    };

    return (
        <section className="educationRS sectionRS" id="education">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("Education")}</h2>
                {isEditMode && (
                    <button type="button" className="cv-mini-btn cv-mini-btn--add" onClick={handleAdd}>
                        <i className="bx bx-plus" /> Thêm
                    </button>
                )}
            </div>

            <div className="educationRS__container bd-gridRS">
                {cvData.education.map((edu, idx) => (
                    <div key={edu.id} className={isEditMode ? "cv-edit-card" : ""}>
                        <div className="educationRS__content">
                            <div className="educationRS__time">
                                <span className="educationRS__rounder" />
                                {idx < cvData.education.length - 1 && (
                                    <span className="educationRS__line" />
                                )}
                            </div>
                            <div className="educationRS__data bd-gridRS" style={{ flex: 1 }}>
                                <h3 className="educationRS__title text-h3">
                                    <EditableText
                                        value={edu.title}
                                        onChange={(val) => updateListItem("education", edu.id, "title", val)}
                                        placeholder="Tên trường"
                                    />
                                </h3>
                                <span className="educationRS__studies">
                                    <EditableText
                                        value={edu.course}
                                        onChange={(val) => updateListItem("education", edu.id, "course", val)}
                                        placeholder="Chuyên ngành"
                                    />
                                </span>
                                <span className="educationRS__studies">
                                    {isEditMode ? (
                                        <EditableText
                                            value={edu.link || ""}
                                            onChange={(val) => updateListItem("education", edu.id, "link", val)}
                                            placeholder="Website (tùy chọn)"
                                            className="cv-editable-url"
                                        />
                                    ) : (
                                        edu.link && (
                                            <a href={edu.link} target="_blank" rel="noreferrer">
                                                {edu.link}
                                            </a>
                                        )
                                    )}
                                </span>
                                <span className="educationRS__year">
                                    <EditableText
                                        value={edu.times}
                                        onChange={(val) => updateListItem("education", edu.id, "times", val)}
                                        placeholder="Thời gian"
                                    />
                                </span>
                            </div>
                        </div>
                        {isEditMode && (
                            <div className="cv-item-actions" style={{ justifyContent: "flex-end", display: "flex", marginTop: "0.35rem" }}>
                                <button
                                    type="button"
                                    className="cv-mini-btn"
                                    disabled={idx === 0}
                                    onClick={() => moveListItem("education", idx, -1)}
                                    title="Di chuyển lên"
                                >
                                    <i className="bx bx-up-arrow-alt" />
                                </button>
                                <button
                                    type="button"
                                    className="cv-mini-btn"
                                    disabled={idx === cvData.education.length - 1}
                                    onClick={() => moveListItem("education", idx, 1)}
                                    title="Di chuyển xuống"
                                >
                                    <i className="bx bx-down-arrow-alt" />
                                </button>
                                <button
                                    type="button"
                                    className="cv-mini-btn cv-mini-btn--delete"
                                    onClick={() => removeListItem("education", edu.id)}
                                    title="Xóa mục đào tạo"
                                >
                                    <i className="bx bx-trash" />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
}

export default Work;
