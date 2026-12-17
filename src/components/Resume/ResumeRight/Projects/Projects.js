import React from "react";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import EditableText from "../../../Editor/EditableText";

function ProjectsRS() {
    const chuyenNgonNgu = useTranslate();
    const {
        cvData,
        isEditMode,
        updateListItem,
        addListItem,
        removeListItem,
        moveListItem,
        updateProjectHighlight,
        addProjectHighlight,
        removeProjectHighlight,
    } = useCV();

    const projects = cvData.projects || [];

    const handleAddProject = () => {
        addListItem("projects", {
            name: "Tên dự án mới",
            times: "2025 - nay",
            role: "Vai trò trong dự án",
            link: "",
            highlights: ["- Mô tả mục tiêu và kết quả đạt được của dự án..."],
        });
    };

    if (!isEditMode && projects.length === 0) {
        return null;
    }

    return (
        <section className="projectsRS sectionRS" id="projects">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("PROJECTS")}</h2>
                {isEditMode && (
                    <button
                        type="button"
                        className="cv-mini-btn cv-mini-btn--add"
                        onClick={handleAddProject}
                    >
                        <i className="bx bx-plus" /> Thêm dự án
                    </button>
                )}
            </div>

            <div className="experienceRS__container bd-gridRS">
                {projects.map((proj, idx) => (
                        <div key={proj.id} className={isEditMode ? "cv-edit-card" : ""}>
                            <div className="experienceRS__content">
                                <div className="experienceRS__time">
                                    <span className="experienceRS__rounder" />
                                    {idx < projects.length - 1 && (
                                        <span className="experienceRS__line" />
                                    )}
                                </div>
                                <div className="experienceRS__data bd-gridRS" style={{ flex: 1 }}>
                                    {isEditMode ? (
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}>
                                            <div style={{ flex: "2 1 180px" }}>
                                                <EditableText
                                                    value={proj.name}
                                                    onChange={(val) => updateListItem("projects", proj.id, "name", val)}
                                                    placeholder="Tên dự án"
                                                    className="experienceRS__title text-h3"
                                                />
                                            </div>
                                            <div style={{ flex: "1 1 120px" }}>
                                                <EditableText
                                                    value={proj.times}
                                                    onChange={(val) => updateListItem("projects", proj.id, "times", val)}
                                                    placeholder="Thời gian"
                                                    className="experienceRS__company"
                                                />
                                            </div>
                                            <div className="cv-item-actions">
                                                <button
                                                    type="button"
                                                    className="cv-mini-btn"
                                                    disabled={idx === 0}
                                                    onClick={() => moveListItem("projects", idx, -1)}
                                                    title="Di chuyển lên"
                                                >
                                                    <i className="bx bx-up-arrow-alt" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="cv-mini-btn"
                                                    disabled={idx === projects.length - 1}
                                                    onClick={() => moveListItem("projects", idx, 1)}
                                                    title="Di chuyển xuống"
                                                >
                                                    <i className="bx bx-down-arrow-alt" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="cv-mini-btn cv-mini-btn--delete"
                                                    onClick={() => removeListItem("projects", proj.id)}
                                                    title="Xóa dự án này"
                                                >
                                                    <i className="bx bx-trash" />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <h3 className="experienceRS__title text-h3">
                                            {chuyenNgonNgu(proj.name)}
                                            {proj.times && (
                                                <span className="experienceRS__company"> ({chuyenNgonNgu(proj.times)})</span>
                                            )}
                                        </h3>
                                    )}

                                    {isEditMode ? (
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                                            <span className="experienceRS__company" style={{ whiteSpace: "nowrap" }}>
                                                Link:
                                            </span>
                                            <EditableText
                                                value={proj.link || ""}
                                                onChange={(val) => updateListItem("projects", proj.id, "link", val)}
                                                placeholder="https://... (tùy chọn)"
                                                className="cv-editable-url"
                                            />
                                        </div>
                                    ) : (
                                        proj.link && (
                                            <a
                                                href={proj.link}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="experienceRS__company"
                                            >
                                                Link: <i>{proj.link}</i>
                                            </a>
                                        )
                                    )}

                                    {(isEditMode || proj.role) && (
                                        <p
                                            className="experienceRS__description"
                                            style={{ display: isEditMode ? "flex" : "block", alignItems: "center", gap: "0.4rem" }}
                                        >
                                            <span style={{ whiteSpace: "nowrap" }}>{chuyenNgonNgu("Role: ")}</span>
                                            <b style={{ flex: 1 }}>
                                                <EditableText
                                                    value={proj.role || ""}
                                                    displayValue={chuyenNgonNgu(proj.role || "")}
                                                    onChange={(val) => updateListItem("projects", proj.id, "role", val)}
                                                    placeholder="Vai trò trong dự án"
                                                />
                                            </b>
                                        </p>
                                    )}

                                    {(proj.highlights || []).map((item, hIdx) => (
                                        <div key={hIdx} className={isEditMode ? "cv-bullet-row" : ""}>
                                            <EditableText
                                                as="p"
                                                multiline
                                                className="experienceRS__description"
                                                value={item}
                                                displayValue={chuyenNgonNgu(item)}
                                                onChange={(val) => updateProjectHighlight(proj.id, hIdx, val)}
                                                placeholder="- Mô tả chi tiết dự án..."
                                            />
                                            {isEditMode && (
                                                <button
                                                    type="button"
                                                    className="cv-mini-btn cv-mini-btn--delete"
                                                    onClick={() => removeProjectHighlight(proj.id, hIdx)}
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
                                                onClick={() => addProjectHighlight(proj.id)}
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

export default ProjectsRS;
