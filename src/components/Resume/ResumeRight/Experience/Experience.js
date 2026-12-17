import React from "react";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import EditableText from "../../../Editor/EditableText";

function ExperienceRS() {
    const chuyenNgonNgu = useTranslate();
    const {
        cvData,
        isEditMode,
        updateListItem,
        addListItem,
        removeListItem,
        moveListItem,
        updateExpHighlight,
        addExpHighlight,
        removeExpHighlight,
    } = useCV();

    const handleAddExperience = () => {
        addListItem("experiences", {
            title: "Tên công ty / Dự án",
            times: "2025 - nay",
            position: "Vị trí công việc",
            highlights: ["- Mô tả công việc và thành tựu..."],
        });
    };

    return (
        <section className="experienceRS sectionRS" id="experience">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("EXPERIENCE")}</h2>
                {isEditMode && (
                    <button
                        type="button"
                        className="cv-mini-btn cv-mini-btn--add"
                        onClick={handleAddExperience}
                    >
                        <i className="bx bx-plus" /> Thêm kinh nghiệm
                    </button>
                )}
            </div>

            <div className="experienceRS__container bd-gridRS">
                {cvData.experiences.map((exp, idx) => (
                    <div key={exp.id} className={isEditMode ? "cv-edit-card" : ""}>
                        <div className="experienceRS__content">
                            <div className="experienceRS__time">
                                <span className="experienceRS__rounder" />
                                {idx < cvData.experiences.length - 1 && (
                                    <span className="experienceRS__line" />
                                )}
                            </div>
                            <div className="experienceRS__data bd-gridRS" style={{ flex: 1 }}>
                                {isEditMode ? (
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}>
                                        <div style={{ flex: "2 1 180px" }}>
                                            <EditableText
                                                value={exp.title}
                                                onChange={(val) => updateListItem("experiences", exp.id, "title", val)}
                                                placeholder="Tên công ty"
                                                className="experienceRS__title text-h3"
                                            />
                                        </div>
                                        <div style={{ flex: "1 1 120px" }}>
                                            <EditableText
                                                value={exp.times}
                                                onChange={(val) => updateListItem("experiences", exp.id, "times", val)}
                                                placeholder="Thời gian"
                                                className="experienceRS__company"
                                            />
                                        </div>
                                        <div className="cv-item-actions">
                                            <button
                                                type="button"
                                                className="cv-mini-btn"
                                                disabled={idx === 0}
                                                onClick={() => moveListItem("experiences", idx, -1)}
                                                title="Di chuyển lên"
                                            >
                                                <i className="bx bx-up-arrow-alt" />
                                            </button>
                                            <button
                                                type="button"
                                                className="cv-mini-btn"
                                                disabled={idx === cvData.experiences.length - 1}
                                                onClick={() => moveListItem("experiences", idx, 1)}
                                                title="Di chuyển xuống"
                                            >
                                                <i className="bx bx-down-arrow-alt" />
                                            </button>
                                            <button
                                                type="button"
                                                className="cv-mini-btn cv-mini-btn--delete"
                                                onClick={() => removeListItem("experiences", exp.id)}
                                                title="Xóa kinh nghiệm này"
                                            >
                                                <i className="bx bx-trash" />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <h3 className="experienceRS__title text-h3">
                                        {chuyenNgonNgu(exp.title)}
                                        {exp.times && (
                                            <span className="experienceRS__company"> ({chuyenNgonNgu(exp.times)})</span>
                                        )}
                                    </h3>
                                )}

                                <p className="experienceRS__description" style={{ display: isEditMode ? "flex" : "block", alignItems: "center", gap: "0.4rem" }}>
                                    <span style={{ whiteSpace: "nowrap" }}>{chuyenNgonNgu("Position: ")}</span>
                                    <b style={{ flex: 1 }}>
                                        <EditableText
                                            value={exp.position}
                                            displayValue={chuyenNgonNgu(exp.position)}
                                            onChange={(val) => updateListItem("experiences", exp.id, "position", val)}
                                            placeholder="Vị trí công việc"
                                        />
                                    </b>
                                </p>

                                {exp.highlights.map((item, hIdx) => (
                                    <div key={hIdx} className={isEditMode ? "cv-bullet-row" : ""}>
                                        <EditableText
                                            as="p"
                                            multiline
                                            className="experienceRS__description"
                                            value={item}
                                            displayValue={chuyenNgonNgu(item)}
                                            onChange={(val) => updateExpHighlight(exp.id, hIdx, val)}
                                            placeholder="- Mô tả công việc..."
                                        />
                                        {isEditMode && (
                                            <button
                                                type="button"
                                                className="cv-mini-btn cv-mini-btn--delete"
                                                onClick={() => removeExpHighlight(exp.id, hIdx)}
                                                title="Xóa dòng"
                                            >
                                                <i className="bx bx-x" />
                                            </button>
                                        )}
                                    </div>
                                ))}

                                {isEditMode && (
                                    <div>
                                        <button
                                            type="button"
                                            className="cv-mini-btn cv-mini-btn--add"
                                            onClick={() => addExpHighlight(exp.id)}
                                        >
                                            <i className="bx bx-plus" /> Thêm mô tả
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default ExperienceRS;
