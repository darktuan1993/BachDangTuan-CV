import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCV } from "../../context/CVContext";
import { loadHtml2Pdf } from "../Download/downloadCV";
import "./Editor.css";

function EditorToolbar() {
    const { i18n } = useTranslation("translation");
    const {
        isEditMode,
        toggleEditMode,
        isJDPanelOpen,
        toggleJDPanel,
        isExportingPDF,
        exportPDF,
        saveStatus,
        clearAllCV,
    } = useCV();
    const [notice, setNotice] = useState("");
    const currentLang = i18n.language || "eng";

    const handleToggleLanguage = () => {
        i18n.changeLanguage(currentLang === "vie" ? "eng" : "vie");
    };

    const showNotice = (msg) => {
        setNotice(msg);
        setTimeout(() => setNotice(""), 3000);
    };

    const handleClearAll = () => {
        if (window.confirm("Bạn có chắc muốn xóa toàn bộ dữ liệu CV hiện tại để nhập mới từ đầu?")) {
            clearAllCV();
            showNotice("Đã xóa trống toàn bộ dữ liệu CV!");
        }
    };

    const handleDownloadPDF = () => {
        exportPDF();
    };

    return (
        <div className="cv-editor-toolbar no-print">
            <div className="cv-editor-toolbar__inner">
                <div className="cv-editor-toolbar__left">
                    <button
                        type="button"
                        className={`cv-toolbar-btn ${isEditMode ? "cv-toolbar-btn--active" : "cv-toolbar-btn--primary"}`}
                        onClick={toggleEditMode}
                    >
                        <i className={`bx ${isEditMode ? "bx-show" : "bx-edit-alt"}`} />
                        <span>{isEditMode ? "Xem trước CV" : "Chỉnh sửa CV"}</span>
                    </button>

                    {isEditMode && (
                        <span className="cv-toolbar-status">
                            <i className="bx bx-check-circle" />
                            {saveStatus === "error"
                                ? "Không thể lưu (bộ nhớ trình duyệt đầy)"
                                : "Đang chỉnh sửa • Tự động lưu"}
                        </span>
                    )}

                    {notice && <span className="cv-toolbar-notice">{notice}</span>}
                </div>

                <div className="cv-editor-toolbar__right">
                    <button
                        type="button"
                        className="cv-toolbar-btn"
                        onClick={handleToggleLanguage}
                        title="Chuyển đổi ngôn ngữ CV (Song ngữ Anh / Việt)"
                    >
                        <i className="bx bx-globe" />
                        <span>{currentLang === "vie" ? "Tiếng Việt" : "English"}</span>
                    </button>

                    <button
                        type="button"
                        className={`cv-toolbar-btn ${isJDPanelOpen ? "cv-toolbar-btn--active" : ""}`}
                        onClick={toggleJDPanel}
                        title="Bật/tắt khung phân tích JD bằng Gemini AI"
                    >
                        <i className="bx bx-bot" />
                        <span>{isJDPanelOpen ? "Ẩn khung JD" : "Phân tích JD (AI)"}</span>
                    </button>

                    <button
                        type="button"
                        className="cv-toolbar-btn"
                        onClick={handleDownloadPDF}
                        onMouseEnter={loadHtml2Pdf}
                        disabled={isExportingPDF}
                        title="Xuất file PDF"
                    >
                        <i className={`bx ${isExportingPDF ? "bx-loader-alt bx-spin" : "bxs-file-pdf"}`} />
                        <span>{isExportingPDF ? "Đang xuất PDF..." : "Tải PDF"}</span>
                    </button>

                    <button
                        type="button"
                        className="cv-toolbar-btn cv-toolbar-btn--danger"
                        onClick={handleClearAll}
                        title="Xóa toàn bộ dữ liệu CV hiện tại để nhập mới từ đầu"
                    >
                        <i className="bx bx-trash" />
                        <span>Xóa trống CV</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default EditorToolbar;
