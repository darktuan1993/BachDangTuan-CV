import React from "react";
import "./Skills.css";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import { SKILL_ICON_OPTIONS } from "../../../../data/defaultCvData";

function SkillRS() {
    const chuyenNgonNgu = useTranslate();
    const { cvData, isEditMode, updateListItem, addListItem, removeListItem } = useCV();

    const getSkillLabelByIcon = (iconValue) => {
        const found = SKILL_ICON_OPTIONS.find((opt) => opt.value === iconValue);
        return found ? found.label : "";
    };

    const handleAdd = () => {
        const defaultOpt = SKILL_ICON_OPTIONS[0];
        addListItem("skills", {
            name: defaultOpt.label,
            icon: defaultOpt.value,
        });
    };

    const handleSelectChange = (skillId, iconValue) => {
        updateListItem("skills", skillId, "icon", iconValue);
        const label = getSkillLabelByIcon(iconValue);
        if (label) {
            updateListItem("skills", skillId, "name", label);
        }
    };

    return (
        <section className="skillsRS sectionRS" id="skills">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("Skill programmer")}</h2>
                {isEditMode && (
                    <button type="button" className="cv-mini-btn cv-mini-btn--add" onClick={handleAdd}>
                        <i className="bx bx-plus" /> Thêm
                    </button>
                )}
            </div>

            {isEditMode ? (
                <div className="bd-gridRS" style={{ gap: "0.5rem" }}>
                    {cvData.skills.map((skill) => (
                        <div key={skill.id} className="cv-edit-card">
                            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                                <i className={skill.icon} />
                                <select
                                    className="cv-editable-select"
                                    value={skill.icon}
                                    onChange={(e) => handleSelectChange(skill.id, e.target.value)}
                                >
                                    {SKILL_ICON_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="cv-mini-btn cv-mini-btn--delete"
                                    style={{ marginLeft: "auto" }}
                                    onClick={() => removeListItem("skills", skill.id)}
                                    title="Xóa kỹ năng"
                                >
                                    <i className="bx bx-trash" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <ul className="skillsRS__content bd-gridRS">
                    {cvData.skills.map((skill) => {
                        const displayName =
                            !skill.name || skill.name === "Kỹ năng mới"
                                ? getSkillLabelByIcon(skill.icon)
                                : skill.name;
                        return (
                            <li key={skill.id} className="skillsRS__name">
                                <i className={skill.icon} style={{ marginRight: "0.35rem" }} />
                                <span>{displayName}</span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

export default SkillRS;
