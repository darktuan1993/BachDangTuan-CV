import React, { useState, useEffect, useCallback } from "react";
import { useCV } from "../../context/CVContext";
import { analyzeJDAndTailorCV, fetchAvailableGeminiModels } from "../../services/geminiService";
import "./JDPanel.css";

const API_KEY_STORAGE = "gemini_api_key_v1";
const MODEL_STORAGE = "gemini_model_v1";
const JD_TEXT_STORAGE = "cv_jd_text_v1";

function JDPanel() {
    const { cvData, canUndoAI, applyAITailoring, undoAITailoring, toggleJDPanel } = useCV();

    const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || "");
    const [showKey, setShowKey] = useState(false);
    const [showSettings, setShowSettings] = useState(() => !localStorage.getItem(API_KEY_STORAGE));
    const [models, setModels] = useState([]);
    const [isLoadingModels, setIsLoadingModels] = useState(false);
    const [modelError, setModelError] = useState("");
    const [model, setModel] = useState(() => localStorage.getItem(MODEL_STORAGE) || "");
    const [previewLang, setPreviewLang] = useState("vi");
    const [jdText, setJdText] = useState(() => localStorage.getItem(JD_TEXT_STORAGE) || "");

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [result, setResult] = useState(null);
    const [activeTab, setActiveTab] = useState("analysis");

    const [selectedSections, setSelectedSections] = useState({
        profession: true,
        profile: true,
        experiences: true,
        projects: true,
    });

    useEffect(() => {
        try {
            if (apiKey) {
                localStorage.setItem(API_KEY_STORAGE, apiKey);
            } else {
                localStorage.removeItem(API_KEY_STORAGE);
            }
        } catch (err) {
            // Ignore storage errors
        }
    }, [apiKey]);

    useEffect(() => {
        try {
            if (model) {
                localStorage.setItem(MODEL_STORAGE, model);
            }
        } catch (err) {
            // Ignore storage errors
        }
    }, [model]);

    const loadModels = useCallback(async (keyToUse) => {
        const trimmed = (keyToUse || "").trim();
        if (!trimmed) {
            setModels([]);
            setModel("");
            setModelError("");
            return [];
        }
        setIsLoadingModels(true);
        setModelError("");
        try {
            const list = await fetchAvailableGeminiModels(trimmed);
            setModels(list);
            setModel((prev) => {
                if (prev && list.some((m) => m.value === prev)) {
                    return prev;
                }
                return list[0].value;
            });
            return list;
        } catch (err) {
            setModels([]);
            setModelError(err.message || "Không thể tải danh sách model.");
            return [];
        } finally {
            setIsLoadingModels(false);
        }
    }, []);

    useEffect(() => {
        const trimmed = apiKey.trim();
        if (!trimmed) {
            setModels([]);
            setModel("");
            setModelError("");
            return;
        }
        const timer = setTimeout(() => {
            loadModels(trimmed);
        }, 500);
        return () => clearTimeout(timer);
    }, [apiKey, loadModels]);

    useEffect(() => {
        try {
            localStorage.setItem(JD_TEXT_STORAGE, jdText);
        } catch (err) {
            // Ignore storage errors
        }
    }, [jdText]);

    const flashNotice = (msg) => {
        setNotice(msg);
        setTimeout(() => setNotice(""), 3500);
    };

    const handleAnalyze = async () => {
        setError("");
        setNotice("");
        if (!apiKey.trim()) {
            setShowSettings(true);
            setError("Vui lòng nhập Google Gemini API Key để bắt đầu phân tích.");
            return;
        }
        if (!jdText.trim()) {
            setError("Vui lòng dán nội dung JD vào ô bên dưới.");
            return;
        }

        setIsAnalyzing(true);
        try {
            let activeModel = model;
            if (!activeModel || models.length === 0) {
                const fetched = await loadModels(apiKey);
                if (!fetched.length) {
                    setShowSettings(true);
                    throw new Error("Không tải được danh sách model khả dụng cho API Key này.");
                }
                activeModel = fetched.some((m) => m.value === activeModel)
                    ? activeModel
                    : fetched[0].value;
            }

            const data = await analyzeJDAndTailorCV({
                apiKey,
                model: activeModel,
                jdText,
                cvData,
            });
            setResult(data);
            const sample = data.tailoredCV?.en || data.tailoredCV;
            setSelectedSections({
                profession: Boolean(sample?.profession),
                profile: Boolean(sample?.profile?.length),
                experiences: Boolean(sample?.experiences?.length),
                projects: Boolean(sample?.projects?.length),
            });
            setActiveTab("analysis");
            setShowSettings(false);
        } catch (err) {
            setError(err.message || "Có lỗi xảy ra khi gọi Gemini API.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleToggleSection = (key) => {
        setSelectedSections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleApplySelected = () => {
        if (!result?.tailoredCV) return;
        const hasAny = Object.values(selectedSections).some(Boolean);
        if (!hasAny) {
            setError("Vui lòng chọn ít nhất 1 mục để áp dụng vào CV.");
            return;
        }
        setError("");
        applyAITailoring(result.tailoredCV, selectedSections, previewLang === "vi" ? "vie" : "eng");
        flashNotice("Đã áp dụng CV song ngữ (Anh/Việt)! Dùng nút ngôn ngữ để chuyển đổi.");
    };

    const handleApplyAll = () => {
        if (!result?.tailoredCV) return;
        setError("");
        const all = { profession: true, profile: true, experiences: true, projects: true };
        setSelectedSections(all);
        applyAITailoring(result.tailoredCV, all, previewLang === "vi" ? "vie" : "eng");
        flashNotice("Đã áp dụng toàn bộ CV song ngữ (Anh/Việt)!");
    };

    const handleUndo = () => {
        undoAITailoring();
        flashNotice("Đã hoàn tác CV về bản trước khi AI áp dụng.");
    };

    const matchScore = Math.max(0, Math.min(100, Number(result?.analysis?.matchScore) || 0));
    const scoreTone =
        matchScore >= 80 ? "high" : matchScore >= 60 ? "medium" : "low";
    const previewCV = result?.tailoredCV
        ? (previewLang === "vi" ? result.tailoredCV.vi : result.tailoredCV.en) || result.tailoredCV.en
        : null;

    return (
        <aside className="jd-panel no-print" aria-label="Phân tích JD bằng Gemini AI">
            <div className="jd-panel__header">
                <div className="jd-panel__title-wrap">
                    <i className="bx bx-bot jd-panel__title-icon" />
                    <div>
                        <h2 className="jd-panel__title">Phân tích JD & AI CV</h2>
                        <span className="jd-panel__subtitle">Powered by Google Gemini</span>
                    </div>
                </div>
                <div className="jd-panel__header-actions">
                    <button
                        type="button"
                        className={`jd-icon-btn ${showSettings ? "jd-icon-btn--active" : ""}`}
                        onClick={() => setShowSettings((prev) => !prev)}
                        title="Cài đặt Gemini API Key & Model"
                    >
                        <i className="bx bx-key" />
                    </button>
                    <button
                        type="button"
                        className="jd-icon-btn"
                        onClick={toggleJDPanel}
                        title="Thu gọn khung JD"
                    >
                        <i className="bx bx-x" />
                    </button>
                </div>
            </div>

            {showSettings && (
                <div className="jd-settings">
                    <div className="jd-field">
                        <div className="jd-field__label-row">
                            <label htmlFor="gemini-api-key" className="jd-label">
                                Gemini API Key
                            </label>
                            <a
                                href="https://aistudio.google.com/apikey"
                                target="_blank"
                                rel="noreferrer"
                                className="jd-link"
                            >
                                Lấy key miễn phí <i className="bx bx-link-external" />
                            </a>
                        </div>
                        <div className="jd-key-input-wrap">
                            <input
                                id="gemini-api-key"
                                type={showKey ? "text" : "password"}
                                className="jd-input"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="AIza..."
                                autoComplete="off"
                            />
                            <button
                                type="button"
                                className="jd-icon-btn"
                                onClick={() => setShowKey((prev) => !prev)}
                                title={showKey ? "Ẩn API Key" : "Hiện API Key"}
                            >
                                <i className={`bx ${showKey ? "bx-hide" : "bx-show"}`} />
                            </button>
                        </div>
                        <p className="jd-hint">
                            Key chỉ lưu trên trình duyệt của bạn (<code>localStorage</code>), gọi trực tiếp Google Gemini.
                        </p>
                    </div>

                    <div className="jd-field">
                        <div className="jd-field__label-row">
                            <label htmlFor="gemini-model" className="jd-label">
                                Model Gemini
                                {models.length > 0 && (
                                    <span className="jd-model-count"> ({models.length} khả dụng)</span>
                                )}
                            </label>
                            <button
                                type="button"
                                className="jd-link jd-link-btn"
                                onClick={() => loadModels(apiKey)}
                                disabled={isLoadingModels || !apiKey.trim()}
                            >
                                <i className={`bx ${isLoadingModels ? "bx-loader-alt bx-spin" : "bx-refresh"}`} />
                                {isLoadingModels ? "Đang tải..." : "Tải lại model"}
                            </button>
                        </div>
                        <select
                            id="gemini-model"
                            className="jd-select"
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            disabled={isLoadingModels || models.length === 0}
                        >
                            {isLoadingModels && (
                                <option value="">Đang tải danh sách model từ Gemini API...</option>
                            )}
                            {!isLoadingModels && models.length === 0 && (
                                <option value="">
                                    {apiKey.trim()
                                        ? "Chưa tải được model — bấm Tải lại model"
                                        : "Nhập API Key để tải danh sách model"}
                                </option>
                            )}
                            {models.map((m) => (
                                <option key={m.value} value={m.value}>
                                    {m.label}
                                </option>
                            ))}
                        </select>
                        {modelError && (
                            <p className="jd-hint jd-hint--error">{modelError}</p>
                        )}
                    </div>
                </div>
            )}

            <div className="jd-body">
                <div className="jd-field">
                    <div className="jd-field__label-row">
                        <label htmlFor="jd-textarea" className="jd-label">
                            Nội dung mô tả công việc (JD)
                        </label>
                        {jdText && (
                            <button
                                type="button"
                                className="jd-text-btn"
                                onClick={() => {
                                    setJdText("");
                                    setResult(null);
                                    setError("");
                                }}
                            >
                                Xóa JD
                            </button>
                        )}
                    </div>
                    <textarea
                        id="jd-textarea"
                        className="jd-textarea"
                        rows={7}
                        value={jdText}
                        onChange={(e) => setJdText(e.target.value)}
                        placeholder="Dán toàn bộ JD (yêu cầu công việc, kỹ năng, trách nhiệm...) vào đây để AI phân tích và điều chỉnh CV phù hợp..."
                    />
                </div>

                <div className="jd-controls-row">
                    <button
                        type="button"
                        className="jd-primary-btn"
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                    >
                        <i className={`bx ${isAnalyzing ? "bx-loader-alt bx-spin" : "bx-sparkles"}`} />
                        <span>{isAnalyzing ? "Đang phân tích & tạo CV song ngữ..." : "Phân tích & Đề xuất CV song ngữ"}</span>
                    </button>
                </div>

                {error && (
                    <div className="jd-alert jd-alert--error">
                        <i className="bx bx-error-circle" />
                        <span>{error}</span>
                    </div>
                )}

                {notice && (
                    <div className="jd-alert jd-alert--success">
                        <i className="bx bx-check-circle" />
                        <span>{notice}</span>
                    </div>
                )}

                {canUndoAI && (
                    <div className="jd-undo-bar">
                        <span>Đã cập nhật CV từ đề xuất AI</span>
                        <button type="button" className="jd-undo-btn" onClick={handleUndo}>
                            <i className="bx bx-undo" /> Hoàn tác
                        </button>
                    </div>
                )}

                {result && (
                    <div className="jd-results">
                        <div className="jd-tabs">
                            <button
                                type="button"
                                className={`jd-tab ${activeTab === "analysis" ? "jd-tab--active" : ""}`}
                                onClick={() => setActiveTab("analysis")}
                            >
                                <i className="bx bx-analyse" /> Phân tích JD
                            </button>
                            <button
                                type="button"
                                className={`jd-tab ${activeTab === "preview" ? "jd-tab--active" : ""}`}
                                onClick={() => setActiveTab("preview")}
                            >
                                <i className="bx bx-file" /> Đề xuất CV
                            </button>
                        </div>

                        {activeTab === "analysis" && (
                            <div className="jd-analysis">
                                <div className="jd-score-card">
                                    <div className={`jd-score-badge jd-score-badge--${scoreTone}`}>
                                        {matchScore}%
                                    </div>
                                    <div className="jd-score-info">
                                        <div className="jd-score-role">
                                            {result.analysis.roleTitle || "Vị trí mục tiêu"}
                                        </div>
                                        <p className="jd-score-summary">{result.analysis.summary}</p>
                                    </div>
                                </div>

                                {result.analysis.matchedKeywords?.length > 0 && (
                                    <div className="jd-block">
                                        <h4 className="jd-block__title">Từ khóa đã khớp</h4>
                                        <div className="jd-chips">
                                            {result.analysis.matchedKeywords.map((kw, idx) => (
                                                <span key={idx} className="jd-chip jd-chip--match">
                                                    {kw}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {result.analysis.missingKeywords?.length > 0 && (
                                    <div className="jd-block">
                                        <h4 className="jd-block__title">Từ khóa nên bổ sung / nhấn mạnh</h4>
                                        <div className="jd-chips">
                                            {result.analysis.missingKeywords.map((kw, idx) => (
                                                <span key={idx} className="jd-chip jd-chip--missing">
                                                    {kw}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {result.analysis.recommendations?.length > 0 && (
                                    <div className="jd-block">
                                        <h4 className="jd-block__title">Gợi ý tối ưu</h4>
                                        <ul className="jd-rec-list">
                                            {result.analysis.recommendations.map((rec, idx) => (
                                                <li key={idx}>{rec}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    className="jd-secondary-btn"
                                    onClick={() => setActiveTab("preview")}
                                >
                                    Xem trước nội dung CV đề xuất <i className="bx bx-right-arrow-alt" />
                                </button>
                            </div>
                        )}

                        {activeTab === "preview" && previewCV && (
                            <div className="jd-preview">
                                <div className="jd-tabs">
                                    <button
                                        type="button"
                                        className={`jd-tab ${previewLang === "vi" ? "jd-tab--active" : ""}`}
                                        onClick={() => setPreviewLang("vi")}
                                    >
                                        Bản Tiếng Việt
                                    </button>
                                    <button
                                        type="button"
                                        className={`jd-tab ${previewLang === "en" ? "jd-tab--active" : ""}`}
                                        onClick={() => setPreviewLang("en")}
                                    >
                                        English Version
                                    </button>
                                </div>

                                <div className="jd-apply-bar">
                                    <button
                                        type="button"
                                        className="jd-primary-btn jd-primary-btn--sm"
                                        onClick={handleApplySelected}
                                    >
                                        <i className="bx bx-check" /> Áp dụng mục đã chọn
                                    </button>
                                    <button
                                        type="button"
                                        className="jd-secondary-btn jd-secondary-btn--sm"
                                        onClick={handleApplyAll}
                                    >
                                        Áp dụng tất cả
                                    </button>
                                </div>

                                {previewCV.profession && (
                                    <div className="jd-preview-card">
                                        <label className="jd-preview-card__header">
                                            <input
                                                type="checkbox"
                                                checked={selectedSections.profession}
                                                onChange={() => handleToggleSection("profession")}
                                            />
                                            <span>Chức danh (Profession)</span>
                                        </label>
                                        <p className="jd-preview-text jd-preview-text--bold">
                                            {previewCV.profession}
                                        </p>
                                    </div>
                                )}

                                {previewCV.profile?.length > 0 && (
                                    <div className="jd-preview-card">
                                        <label className="jd-preview-card__header">
                                            <input
                                                type="checkbox"
                                                checked={selectedSections.profile}
                                                onChange={() => handleToggleSection("profile")}
                                            />
                                            <span>Lời giới thiệu (Profile)</span>
                                        </label>
                                        {previewCV.profile.map((line, idx) => (
                                            <p key={idx} className="jd-preview-text">
                                                {line}
                                            </p>
                                        ))}
                                    </div>
                                )}

                                {previewCV.experiences?.length > 0 && (
                                    <div className="jd-preview-card">
                                        <label className="jd-preview-card__header">
                                            <input
                                                type="checkbox"
                                                checked={selectedSections.experiences}
                                                onChange={() => handleToggleSection("experiences")}
                                            />
                                            <span>Kinh nghiệm làm việc ({previewCV.experiences.length} công ty)</span>
                                        </label>
                                        {previewCV.experiences.map((exp, idx) => (
                                            <div key={exp.id || idx} className="jd-preview-item">
                                                <div className="jd-preview-item__title">
                                                    {exp.title} {exp.times ? `(${exp.times})` : ""} — <em>{exp.position}</em>
                                                </div>
                                                {(exp.highlights || []).map((h, hIdx) => (
                                                    <p key={hIdx} className="jd-preview-text">
                                                        {h}
                                                    </p>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {previewCV.projects?.length > 0 && (
                                    <div className="jd-preview-card">
                                        <label className="jd-preview-card__header">
                                            <input
                                                type="checkbox"
                                                checked={selectedSections.projects}
                                                onChange={() => handleToggleSection("projects")}
                                            />
                                            <span>Dự án tiêu biểu ({previewCV.projects.length})</span>
                                        </label>
                                        {previewCV.projects.map((proj, idx) => (
                                            <div key={proj.id || idx} className="jd-preview-item">
                                                <div className="jd-preview-item__title">
                                                    {proj.name} {proj.times ? `(${proj.times})` : ""} — <em>{proj.role}</em>
                                                </div>
                                                {(proj.highlights || []).map((h, hIdx) => (
                                                    <p key={hIdx} className="jd-preview-text">
                                                        {h}
                                                    </p>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </aside>
    );
}

export default JDPanel;
