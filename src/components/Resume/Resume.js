import React, { useEffect } from "react";
import ResumeLeft from "./ResumeLeft/ResumeLeft";
import ResumeRight from "./ResumeRight/ResumeRight";
import ScrollTopRS from "./ScrollTop/ScrollTopRS";
import EditorToolbar from "../Editor/EditorToolbar";
import EditableText from "../Editor/EditableText";
import JDPanel from "../JD/JDPanel";
import { useCV } from "../../context/CVContext";
import "./Resume.css";

function Resume() {
    const { cvData, isJDPanelOpen, updatePersonal } = useCV();

    useEffect(() => {
        document.body.classList.add("resumeCV-bg");
        return () => {
            document.body.classList.remove("resumeCV-bg");
        };
    }, []);

    return (
        <div>
            <EditorToolbar />
            <div className={`cv-workspace ${isJDPanelOpen ? "cv-workspace--split" : ""}`}>
                <main className="cv-workspace__cv l-mainRS bd-containerRS">
                    <div className="resume" id="area-cv">
                        <ResumeLeft />
                        <ResumeRight />
                    </div>
                    <div style={{ textAlign: "center", marginTop: "0.75rem" }}>
                        <EditableText
                            value={cvData.personal.footerText}
                            onChange={(val) => updatePersonal("footerText", val)}
                            placeholder="Footer text..."
                            style={{ textAlign: "center", maxWidth: "320px", margin: "0 auto" }}
                        />
                    </div>
                </main>
                {isJDPanelOpen && <JDPanel />}
            </div>
            <ScrollTopRS />
        </div>
    );
}

export default Resume;
