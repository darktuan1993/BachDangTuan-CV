import React from "react";
import HomeRS from "./Home/Home";
import "./ResumeLeft.css";
import SkillRS from "./Skills/Skills";
import SocialRS from "./Social/Social";
import Work from "./Work/Work";
import CertificateRS from "../ResumeRight/Certificates/Certificates";
import HobbieRS from "./Hobbie/Hobbie";

function ResumeLeft() {
    return (
        <div className="resume__left">
            <HomeRS />
            <SocialRS />
            <CertificateRS />
            <SkillRS />
            <Work />
            <HobbieRS />
        </div>
    );
}

export default ResumeLeft;
