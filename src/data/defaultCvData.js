export const EMPTY_AVATAR_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%23e5e7eb'/%3E%3Ccircle cx='60' cy='46' r='22' fill='%239ca3af'/%3E%3Cpath d='M22 108c4-22 20-34 38-34s34 12 38 34' fill='%239ca3af'/%3E%3C/svg%3E";

export const SOCIAL_ICON_OPTIONS = [
    { label: "LinkedIn", value: "bx bxl-linkedin socialRS__icon" },
    { label: "GitHub", value: "bx bxl-github socialRS__icon" },
    { label: "Skype", value: "bx bxl-skype socialRS__icon" },
    { label: "Facebook", value: "bx bxl-facebook socialRS__icon" },
    { label: "Telegram", value: "bx bxl-telegram socialRS__icon" },
    { label: "Twitter / X", value: "bx bxl-twitter socialRS__icon" },
    { label: "Website", value: "bx bx-globe socialRS__icon" },
    { label: "Phone", value: "bx bx-phone socialRS__icon" },
];

export const SKILL_ICON_OPTIONS = [
    { label: "Code / File", value: "bx bx-file skill-icon" },
    { label: "NodeJS", value: "bx bxl-nodejs skill-icon" },
    { label: "Golang", value: "bx bxl-go-lang skill-icon" },
    { label: "Angular", value: "bx bxl-angular skill-icon" },
    { label: "React", value: "bx bxl-react skill-icon" },
    { label: "Python", value: "bx bxl-python skill-icon" },
    { label: "Docker", value: "bx bxl-docker skill-icon" },
    { label: "Kubernetes", value: "bx bxl-kubernetes skill-icon" },
    { label: "Git", value: "bx bxl-git skill-icon" },
    { label: "AWS", value: "bx bxl-aws skill-icon" },
    { label: "Terminal", value: "bx bx-terminal skill-icon" },
    { label: "Cloud", value: "bx bx-cloud skill-icon" },
    { label: "Server", value: "bx bx-server skill-icon" },
];

const defaultCvData = {
    personal: {
        avatar: EMPTY_AVATAR_SVG,
        fullName: "",
        profession: "",
        dob: "",
        address: "",
        email: "",
        phone: "",
        website: "",
        footerText: "",
    },
    social: [],
    profile: [],
    certificates: [],
    skills: [],
    education: [],
    hobbies: [],
    experiences: [],
    projects: [],
    translations: {
        vie: {},
    },
};

export default defaultCvData;
