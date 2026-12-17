import React from "react";
import { useTranslate } from "../../../../i18n/translate";
import { useCV } from "../../../../context/CVContext";
import EditableText from "../../../Editor/EditableText";
import EditableImage from "../../../Editor/EditableImage";
import defaultCertImg from "./image/cka.png";

function CertificateRS() {
    const chuyenNgonNgu = useTranslate();
    const { cvData, isEditMode, updateListItem, addListItem, removeListItem, moveListItem } = useCV();

    const handleAdd = () => {
        addListItem("certificates", {
            title: "Tên chứng chỉ mới",
            image: defaultCertImg,
            link: "",
        });
    };

    return (
        <section className="certificateRS sectionRS" id="certificates">
            <div className={isEditMode ? "cv-section-header" : ""}>
                <h2 className="sectionRS-title text-h2">{chuyenNgonNgu("Certificates & Verify")}</h2>
                {isEditMode && (
                    <button type="button" className="cv-mini-btn cv-mini-btn--add" onClick={handleAdd}>
                        <i className="bx bx-plus" /> Thêm
                    </button>
                )}
            </div>

            {cvData.certificates.map((cert, idx) =>
                isEditMode ? (
                    <div key={cert.id} className="cv-edit-card">
                        <div className="certificateRS__container bd-flex" style={{ paddingBottom: "0.35rem" }}>
                            <EditableImage
                                src={cert.image}
                                alt="Certificate"
                                width="46"
                                height="46"
                                maxSize={160}
                                onChange={(dataUrl) => updateListItem("certificates", cert.id, "image", dataUrl)}
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <EditableText
                                    value={cert.title}
                                    onChange={(val) => updateListItem("certificates", cert.id, "title", val)}
                                    placeholder="Tên chứng chỉ"
                                    className="certificateRS__title text-h4"
                                />
                                <EditableText
                                    value={cert.link || ""}
                                    onChange={(val) => updateListItem("certificates", cert.id, "link", val)}
                                    placeholder="Link xác thực (tùy chọn)"
                                    className="cv-editable-url"
                                />
                            </div>
                        </div>
                        <div className="cv-item-actions" style={{ justifyContent: "flex-end", display: "flex" }}>
                            <button
                                type="button"
                                className="cv-mini-btn"
                                disabled={idx === 0}
                                onClick={() => moveListItem("certificates", idx, -1)}
                                title="Di chuyển lên"
                            >
                                <i className="bx bx-up-arrow-alt" />
                            </button>
                            <button
                                type="button"
                                className="cv-mini-btn"
                                disabled={idx === cvData.certificates.length - 1}
                                onClick={() => moveListItem("certificates", idx, 1)}
                                title="Di chuyển xuống"
                            >
                                <i className="bx bx-down-arrow-alt" />
                            </button>
                            <button
                                type="button"
                                className="cv-mini-btn cv-mini-btn--delete"
                                onClick={() => removeListItem("certificates", cert.id)}
                                title="Xóa chứng chỉ"
                            >
                                <i className="bx bx-trash" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div key={cert.id} className="certificateRS__container bd-flex">
                        <img src={cert.image} alt="Certificate" width="50" height="50" />
                        {cert.link ? (
                            <a
                                href={cert.link}
                                target="_blank"
                                rel="noreferrer"
                                className="certificateRS__title text-h4"
                                style={{ margin: 0 }}
                            >
                                {cert.title}{" "}
                                <small style={{ fontStyle: "italic" }}>(click verify)</small>
                            </a>
                        ) : (
                            <span className="certificateRS__title text-h4" style={{ margin: 0 }}>
                                {cert.title}
                            </span>
                        )}
                    </div>
                )
            )}
        </section>
    );
}

export default CertificateRS;
