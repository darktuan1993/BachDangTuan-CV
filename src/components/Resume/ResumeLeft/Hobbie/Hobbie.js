import React from "react";
import "./Skills.css";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import EditableText from "../../../Editor/EditableText";
import EditableImage from "../../../Editor/EditableImage";
import defaultHobbyImg from "./image/education.png";

function HobbieRS() {
    const chuyenNgonNgu = useTranslate();
    const { cvData, isEditMode, updateListItem, addListItem, removeListItem } = useCV();

    const handleAdd = () => {
        addListItem("hobbies", {
            name: "Sở thích mới",
            image: defaultHobbyImg,
        });
    };

    return (
        <section className="skillsRS sectionRS" id="hobbies">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("Interests")}</h2>
                {isEditMode && (
                    <button type="button" className="cv-mini-btn cv-mini-btn--add" onClick={handleAdd}>
                        <i className="bx bx-plus" /> Thêm
                    </button>
                )}
            </div>

            {isEditMode ? (
                <div className="bd-gridRS" style={{ gap: "0.5rem" }}>
                    {cvData.hobbies.map((hobby) => (
                        <div key={hobby.id} className="cv-edit-card">
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <EditableImage
                                    src={hobby.image}
                                    alt={hobby.name}
                                    width="36"
                                    height="36"
                                    maxSize={128}
                                    onChange={(dataUrl) => updateListItem("hobbies", hobby.id, "image", dataUrl)}
                                />
                                <div style={{ flex: 1 }}>
                                    <EditableText
                                        value={hobby.name}
                                        onChange={(val) => updateListItem("hobbies", hobby.id, "name", val)}
                                        placeholder="Tên sở thích"
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="cv-mini-btn cv-mini-btn--delete"
                                    onClick={() => removeListItem("hobbies", hobby.id)}
                                    title="Xóa sở thích"
                                >
                                    <i className="bx bx-trash" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <ul className="skillsRS__content bd-gridRS">
                    {cvData.hobbies.map((hobby) => (
                        <li key={hobby.id} className="skillsRS__name">
                            <img src={hobby.image} alt={hobby.name} width="40" height="40" />
                            <span style={{ paddingLeft: "5px" }}>{hobby.name}</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default HobbieRS;
