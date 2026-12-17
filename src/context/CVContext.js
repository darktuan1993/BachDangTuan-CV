import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import i18n from "../i18n/i18n";
import defaultCvData from "../data/defaultCvData";
import { clickGene } from "../components/Download/downloadCV";

const STORAGE_KEY = "cv_builder_data_v2";

const CVContext = createContext(null);

const generateId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const mergeWithDefaults = (saved) => {
    if (!saved || typeof saved !== "object") return defaultCvData;
    return {
        personal: { ...defaultCvData.personal, ...(saved.personal || {}) },
        social: Array.isArray(saved.social) ? saved.social : defaultCvData.social,
        profile: Array.isArray(saved.profile) ? saved.profile : defaultCvData.profile,
        certificates: Array.isArray(saved.certificates) ? saved.certificates : defaultCvData.certificates,
        skills: Array.isArray(saved.skills) ? saved.skills : defaultCvData.skills,
        education: Array.isArray(saved.education) ? saved.education : defaultCvData.education,
        hobbies: Array.isArray(saved.hobbies) ? saved.hobbies : defaultCvData.hobbies,
        experiences: Array.isArray(saved.experiences) ? saved.experiences : defaultCvData.experiences,
        projects: Array.isArray(saved.projects) ? saved.projects : defaultCvData.projects,
        translations: {
            vie: {
                ...(saved.translations && saved.translations.vie ? saved.translations.vie : {}),
            },
        },
    };
};

export function CVProvider({ children }) {
    const [cvData, setCvData] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                return mergeWithDefaults(JSON.parse(raw));
            }
        } catch (err) {
            console.warn("Failed to load saved CV data from localStorage:", err);
        }
        return defaultCvData;
    });

    const [isEditMode, setIsEditMode] = useState(() => {
        try {
            return !localStorage.getItem(STORAGE_KEY);
        } catch (err) {
            return true;
        }
    });
    const [isExportingPDF, setIsExportingPDF] = useState(false);
    const [isJDPanelOpen, setIsJDPanelOpen] = useState(true);
    const [previousCvData, setPreviousCvData] = useState(null);
    const [saveStatus, setSaveStatus] = useState("saved");

    useEffect(() => {
        const vieMap = cvData.translations && cvData.translations.vie;
        if (vieMap && Object.keys(vieMap).length > 0) {
            i18n.addResourceBundle("vie", "translation", vieMap, true, true);
        }
    }, [cvData.translations]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cvData));
            setSaveStatus("saved");
        } catch (err) {
            console.warn("Failed to save CV data to localStorage:", err);
            setSaveStatus("error");
        }
    }, [cvData]);

    const toggleEditMode = useCallback(() => {
        setIsEditMode((prev) => !prev);
    }, []);

    const toggleJDPanel = useCallback(() => {
        setIsJDPanelOpen((prev) => !prev);
    }, []);

    const updatePersonal = useCallback((field, value) => {
        setCvData((prev) => ({
            ...prev,
            personal: {
                ...prev.personal,
                [field]: value,
            },
        }));
    }, []);

    // Profile paragraphs
    const updateProfile = useCallback((index, value) => {
        setCvData((prev) => {
            const next = [...prev.profile];
            next[index] = value;
            return { ...prev, profile: next };
        });
    }, []);

    const addProfile = useCallback(() => {
        setCvData((prev) => ({
            ...prev,
            profile: [...prev.profile, "- Nhập nội dung giới thiệu..."],
        }));
    }, []);

    const removeProfile = useCallback((index) => {
        setCvData((prev) => ({
            ...prev,
            profile: prev.profile.filter((_, idx) => idx !== index),
        }));
    }, []);

    // Generic list operations (social, certificates, skills, education, hobbies, experiences)
    const updateListItem = useCallback((section, id, field, value) => {
        setCvData((prev) => ({
            ...prev,
            [section]: prev[section].map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            ),
        }));
    }, []);

    const addListItem = useCallback((section, template) => {
        setCvData((prev) => ({
            ...prev,
            [section]: [
                ...prev[section],
                { ...template, id: generateId(section) },
            ],
        }));
    }, []);

    const removeListItem = useCallback((section, id) => {
        setCvData((prev) => ({
            ...prev,
            [section]: prev[section].filter((item) => item.id !== id),
        }));
    }, []);

    const moveListItem = useCallback((section, index, direction) => {
        setCvData((prev) => {
            const list = [...prev[section]];
            const targetIndex = index + direction;
            if (targetIndex < 0 || targetIndex >= list.length) return prev;
            const temp = list[index];
            list[index] = list[targetIndex];
            list[targetIndex] = temp;
            return { ...prev, [section]: list };
        });
    }, []);

    // Experience highlights operations
    const updateExpHighlight = useCallback((expId, highlightIdx, value) => {
        setCvData((prev) => ({
            ...prev,
            experiences: prev.experiences.map((exp) => {
                if (exp.id !== expId) return exp;
                const nextHighlights = [...exp.highlights];
                nextHighlights[highlightIdx] = value;
                return { ...exp, highlights: nextHighlights };
            }),
        }));
    }, []);

    const addExpHighlight = useCallback((expId) => {
        setCvData((prev) => ({
            ...prev,
            experiences: prev.experiences.map((exp) =>
                exp.id === expId
                    ? { ...exp, highlights: [...exp.highlights, "- Mô tả công việc mới..."] }
                    : exp
            ),
        }));
    }, []);

    const removeExpHighlight = useCallback((expId, highlightIdx) => {
        setCvData((prev) => ({
            ...prev,
            experiences: prev.experiences.map((exp) =>
                exp.id === expId
                    ? {
                          ...exp,
                          highlights: exp.highlights.filter((_, idx) => idx !== highlightIdx),
                      }
                    : exp
            ),
        }));
    }, []);

    // Project highlights operations
    const updateProjectHighlight = useCallback((projectId, highlightIdx, value) => {
        setCvData((prev) => ({
            ...prev,
            projects: prev.projects.map((proj) => {
                if (proj.id !== projectId) return proj;
                const nextHighlights = [...proj.highlights];
                nextHighlights[highlightIdx] = value;
                return { ...proj, highlights: nextHighlights };
            }),
        }));
    }, []);

    const addProjectHighlight = useCallback((projectId) => {
        setCvData((prev) => ({
            ...prev,
            projects: prev.projects.map((proj) =>
                proj.id === projectId
                    ? { ...proj, highlights: [...proj.highlights, "- Mô tả chi tiết dự án..."] }
                    : proj
            ),
        }));
    }, []);

    const removeProjectHighlight = useCallback((projectId, highlightIdx) => {
        setCvData((prev) => ({
            ...prev,
            projects: prev.projects.map((proj) =>
                proj.id === projectId
                    ? {
                          ...proj,
                          highlights: proj.highlights.filter((_, idx) => idx !== highlightIdx),
                      }
                    : proj
            ),
        }));
    }, []);

    // Reset & Export PDF
    const resetToDefault = useCallback(() => {
        localStorage.removeItem(STORAGE_KEY);
        setPreviousCvData(null);
        setCvData(defaultCvData);
    }, []);

    const clearAllCV = useCallback(() => {
        localStorage.removeItem(STORAGE_KEY);
        setCvData((prev) => {
            setPreviousCvData(prev);
            return defaultCvData;
        });
        setIsEditMode(true);
    }, []);

    const applyAITailoring = useCallback((tailoredCV, selectedSections, targetLang) => {
        if (!tailoredCV) return;
        const enCV = tailoredCV.en || tailoredCV;
        const viCV = tailoredCV.vi || enCV;

        setCvData((prev) => {
            setPreviousCvData(prev);
            const next = { ...prev };
            const vieMap = { ...(prev.translations?.vie || {}) };

            const registerPair = (enVal, viVal) => {
                if (typeof enVal === "string" && enVal.trim() && typeof viVal === "string" && viVal.trim()) {
                    vieMap[enVal.trim()] = viVal.trim();
                }
            };

            if (selectedSections.profession && typeof enCV.profession === "string" && enCV.profession.trim()) {
                const enProf = enCV.profession.trim();
                next.personal = {
                    ...prev.personal,
                    profession: enProf,
                };
                registerPair(enProf, viCV.profession);
            }

            if (selectedSections.profile && Array.isArray(enCV.profile) && enCV.profile.length > 0) {
                const enLines = enCV.profile.filter((line) => typeof line === "string" && line.trim());
                const viLines = Array.isArray(viCV.profile) ? viCV.profile : [];
                next.profile = enLines;
                enLines.forEach((line, idx) => registerPair(line, viLines[idx]));
            }

            if (selectedSections.experiences && Array.isArray(enCV.experiences) && enCV.experiences.length > 0) {
                const viExps = Array.isArray(viCV.experiences) ? viCV.experiences : [];
                const viById = new Map(viExps.map((item) => [item.id, item]));
                const existingById = new Map(prev.experiences.map((item) => [item.id, item]));

                const merged = enCV.experiences.map((enItem, idx) => {
                    const existing = existingById.get(enItem.id);
                    const viItem = viById.get(enItem.id) || viExps[idx] || {};

                    const title = (enItem.title || existing?.title || "Sample Company").trim();
                    const times = (enItem.times || existing?.times || "202x - Present").trim();
                    const position = (enItem.position || existing?.position || "Engineer").trim();
                    const highlights = Array.isArray(enItem.highlights) && enItem.highlights.length > 0
                        ? enItem.highlights.filter((h) => typeof h === "string" && h.trim())
                        : (existing?.highlights || []);

                    registerPair(title, viItem.title);
                    registerPair(times, viItem.times);
                    registerPair(position, viItem.position);
                    const viHighlights = Array.isArray(viItem.highlights) ? viItem.highlights : [];
                    highlights.forEach((h, hIdx) => registerPair(h, viHighlights[hIdx]));

                    return {
                        id: existing?.id || enItem.id || generateId(`exp-${idx}`),
                        title,
                        times,
                        position,
                        highlights,
                    };
                });

                next.experiences = merged;
            }

            if (selectedSections.projects && Array.isArray(enCV.projects) && enCV.projects.length > 0) {
                const viProjs = Array.isArray(viCV.projects) ? viCV.projects : [];
                const viById = new Map(viProjs.map((item) => [item.id, item]));
                const prevProjects = prev.projects || [];
                const existingById = new Map(prevProjects.map((item) => [item.id, item]));

                const merged = enCV.projects.map((enItem, idx) => {
                    const existing = existingById.get(enItem.id);
                    const viItem = viById.get(enItem.id) || viProjs[idx] || {};

                    const name = (enItem.name || existing?.name || "Sample Project").trim();
                    const times = (enItem.times || existing?.times || "202x - Present").trim();
                    const role = (enItem.role || existing?.role || "Core Engineer").trim();
                    const highlights = Array.isArray(enItem.highlights) && enItem.highlights.length > 0
                        ? enItem.highlights.filter((h) => typeof h === "string" && h.trim())
                        : (existing?.highlights || []);

                    registerPair(name, viItem.name);
                    registerPair(times, viItem.times);
                    registerPair(role, viItem.role);
                    const viHighlights = Array.isArray(viItem.highlights) ? viItem.highlights : [];
                    highlights.forEach((h, hIdx) => registerPair(h, viHighlights[hIdx]));

                    return {
                        id: existing?.id || enItem.id || generateId(`proj-${idx}`),
                        name,
                        times,
                        role,
                        link: existing?.link || enItem.link || "",
                        highlights,
                    };
                });

                next.projects = merged;
            }

            next.translations = { vie: vieMap };
            i18n.addResourceBundle("vie", "translation", vieMap, true, true);
            return next;
        });

        if (targetLang === "vie" || targetLang === "eng") {
            i18n.changeLanguage(targetLang);
        }
        setIsEditMode(false);
    }, []);

    const undoAITailoring = useCallback(() => {
        if (!previousCvData) return;
        setCvData(previousCvData);
        setPreviousCvData(null);
    }, [previousCvData]);

    const exportPDF = useCallback(async () => {
        if (isExportingPDF) return;
        setIsExportingPDF(true);
        try {
            if (isEditMode) {
                setIsEditMode(false);
                await new Promise((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve))
                );
            }
            await clickGene({ fullName: cvData.personal.fullName });
        } finally {
            setIsExportingPDF(false);
        }
    }, [isExportingPDF, isEditMode, cvData.personal.fullName]);

    return (
        <CVContext.Provider
            value={{
                cvData,
                isEditMode,
                setIsEditMode,
                toggleEditMode,
                isJDPanelOpen,
                setIsJDPanelOpen,
                toggleJDPanel,
                isExportingPDF,
                exportPDF,
                canUndoAI: Boolean(previousCvData),
                applyAITailoring,
                undoAITailoring,
                saveStatus,
                updatePersonal,
                updateProfile,
                addProfile,
                removeProfile,
                updateListItem,
                addListItem,
                removeListItem,
                moveListItem,
                updateExpHighlight,
                addExpHighlight,
                removeExpHighlight,
                updateProjectHighlight,
                addProjectHighlight,
                removeProjectHighlight,
                clearAllCV,
                resetToDefault,
            }}
        >
            {children}
        </CVContext.Provider>
    );
}

export function useCV() {
    const ctx = useContext(CVContext);
    if (!ctx) {
        throw new Error("useCV must be used within a CVProvider");
    }
    return ctx;
}
