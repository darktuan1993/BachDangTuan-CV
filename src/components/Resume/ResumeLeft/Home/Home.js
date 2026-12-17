import React, { useEffect } from "react";
import { loadHtml2Pdf } from "../../../Download/downloadCV";
import { useTranslation } from "react-i18next";
import { useCV } from "../../../../context/CVContext";
import EditableText from "../../../Editor/EditableText";
import EditableImage from "../../../Editor/EditableImage";

function HomeRS() {
    const { cvData, isEditMode, isExportingPDF, exportPDF, updatePersonal } = useCV();
    const { personal } = cvData;
    const { t: chuyenNgonNgu, i18n } = useTranslation("translation");

    useEffect(() => {
        const selectedTheme = localStorage.getItem("selected-theme");
        const selectedIcon = localStorage.getItem("selected-icon");
        const themeButton = document.getElementById("theme-button");
        if (selectedTheme === "dark") {
            document.body.classList.add("dark-theme");
            if (themeButton && selectedIcon === "bx-moon") {
                themeButton.classList.add("bx-sun");
            }
        }
    }, []);

    const selectTheme = () => {
        const themeButton = document.getElementById("theme-button");
        const darkTheme = "dark-theme";
        const iconTheme = "bx-sun";

        document.body.classList.toggle(darkTheme);
        if (themeButton) {
            themeButton.classList.toggle(iconTheme);
        }

        const currentTheme = document.body.classList.contains(darkTheme) ? "dark" : "light";
        const currentIcon =
            themeButton && themeButton.classList.contains(iconTheme) ? "bx-moon" : "bx-sun";

        localStorage.setItem("selected-theme", currentTheme);
        localStorage.setItem("selected-icon", currentIcon);
    };

    const changeLanguage = (e) => {
        i18n.changeLanguage(e.target.value);
    };

    const handleDownloadClick = () => {
        exportPDF();
    };

    return (
        <section className="homeRS" id="home">
            {/* Theme change button */}
            <i
                className="bx bx-moon change-theme no-print"
                onClick={selectTheme}
                title="Theme"
                id="theme-button"
            />
            <div className="change-language no-print">
                <select
                    style={{ border: "1px solid #ccc", borderRadius: "8px", padding: "2px 6px" }}
                    onChange={changeLanguage}
                    value={i18n.language || "eng"}
                >
                    <option value="eng">English</option>
                    <option value="vie">Tiếng Việt</option>
                </select>
            </div>
            <div className="homeRS__container sectionRS bd-gridRS">
                <div className="homeRS__data bd-gridRS">
                    <EditableImage
                        src={personal.avatar}
                        alt="avt"
                        className="homeRS__img"
                        maxSize={320}
                        onChange={(dataUrl) => updatePersonal("avatar", dataUrl)}
                    />
                    <h1 className="homeRS__title text-h1">
                        <EditableText
                            value={personal.fullName}
                            displayValue={chuyenNgonNgu(personal.fullName)}
                            onChange={(val) => updatePersonal("fullName", val)}
                            placeholder="Họ và tên"
                            style={{ textAlign: "center" }}
                        />
                    </h1>
                    <h2 className="homeRS__profession text-h3">
                        <EditableText
                            value={personal.profession}
                            displayValue={chuyenNgonNgu(personal.profession)}
                            onChange={(val) => updatePersonal("profession", val)}
                            placeholder="Chức danh / Vị trí"
                            style={{ textAlign: "center" }}
                        />
                    </h2>
                    <div className="button-download no-print">
                        <button
                            title="Generate PDF"
                            id="resume-button"
                            className="btn-grad"
                            onClick={handleDownloadClick}
                            onMouseEnter={loadHtml2Pdf}
                            disabled={isExportingPDF}
                        >
                            {isExportingPDF ? "Đang xuất PDF..." : chuyenNgonNgu("download cv")}
                        </button>
                    </div>
                </div>
                <div className="homeRS__address bd-gridRS">
                    <span className="homeRS__information">
                        <i className="bx bx-calendar homeRS__icon" />
                        <EditableText
                            value={personal.dob}
                            onChange={(val) => updatePersonal("dob", val)}
                            placeholder="Ngày sinh"
                        />
                    </span>
                    <span className="homeRS__information">
                        <i className="bx bx-map homeRS__icon" />
                        <EditableText
                            value={personal.address}
                            displayValue={chuyenNgonNgu(personal.address)}
                            onChange={(val) => updatePersonal("address", val)}
                            placeholder="Địa chỉ"
                        />
                    </span>
                    <span className="homeRS__information">
                        <i className="bx bx-envelope homeRS__icon" />
                        <EditableText
                            value={personal.email}
                            displayValue={chuyenNgonNgu(personal.email)}
                            onChange={(val) => updatePersonal("email", val)}
                            placeholder="Email"
                        />
                    </span>
                    <span className="homeRS__information">
                        <i className="bx bx-phone homeRS__icon" />
                        <EditableText
                            value={personal.phone}
                            onChange={(val) => updatePersonal("phone", val)}
                            placeholder="Số điện thoại"
                        />
                    </span>
                    <span className="homeRS__information">
                        <i className="bx bx-globe homeRS__icon" />
                        {isEditMode ? (
                            <EditableText
                                value={personal.website}
                                onChange={(val) => updatePersonal("website", val)}
                                placeholder="https://..."
                            />
                        ) : (
                            <a href={personal.website} target="_blank" rel="noreferrer">
                                {personal.website}
                            </a>
                        )}
                    </span>
                </div>
            </div>
        </section>
    );
}

export default HomeRS;
