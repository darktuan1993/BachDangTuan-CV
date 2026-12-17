import React from "react";
import ExperienceRS from "./Experience/Experience";
import ProjectsRS from "./Projects/Projects";
import "./ResumeRight.css";
import ProfileRS from "../ResumeLeft/Profile/Profile";

function ResumeRight() {
    return (
        <div className="resume__right">
            <ProfileRS />
            <ExperienceRS />
            <ProjectsRS />
        </div>
    );
}

export default ResumeRight;
