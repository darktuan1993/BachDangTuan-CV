import React from "react";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import EditableText from "../../../Editor/EditableText";

function ProfileRS() {
    const chuyenNgonNgu = useTranslate();
    const { cvData, isEditMode, updateProfile, addProfile, removeProfile } = useCV();

    return (
        <section className="profileRS sectionRS" id="profile">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("profile")}</h2>
                {isEditMode && (
                    <button type="button" className="cv-mini-btn cv-mini-btn--add" onClick={addProfile}>
                        <i className="bx bx-plus" /> Thêm đoạn
                    </button>
                )}
            </div>
            <div className="bd-gridRS" style={{ gap: "0.5rem" }}>
                {cvData.profile.map((paragraph, idx) => (
                    <div key={idx} className={isEditMode ? "cv-bullet-row" : ""}>
                        <EditableText
                            as="p"
                            multiline
                            value={paragraph}
                            displayValue={chuyenNgonNgu(paragraph)}
                            onChange={(val) => updateProfile(idx, val)}
                            placeholder="Nhập lời giới thiệu..."
                        />
                        {isEditMode && (
                            <button
                                type="button"
                                className="cv-mini-btn cv-mini-btn--delete"
                                onClick={() => removeProfile(idx)}
                                title="Xóa đoạn"
                            >
                                <i className="bx bx-x" />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
}

export default ProfileRS;
