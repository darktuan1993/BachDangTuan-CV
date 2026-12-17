const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

const EXCLUDED_MODEL_PATTERNS = [
    /embedding/i,
    /imagen/i,
    /veo/i,
    /aqa/i,
    /tts/i,
    /audio/i,
    /image-generation/i,
    /robotics/i,
    /computer-use/i,
    /learnlm/i,
];

export async function fetchAvailableGeminiModels(apiKey) {
    if (!apiKey || !apiKey.trim()) {
        throw new Error("Vui lòng nhập Google Gemini API Key để tải danh sách model.");
    }

    const endpoint = `${GEMINI_API_BASE}?key=${encodeURIComponent(apiKey.trim())}&pageSize=100`;

    let response;
    try {
        response = await fetch(endpoint, { method: "GET" });
    } catch (networkErr) {
        throw new Error("Không thể kết nối tới Google Gemini API để tải danh sách model.");
    }

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
        const apiMessage = payload?.error?.message || `Lỗi HTTP ${response.status}`;
        if (response.status === 400 || response.status === 403) {
            throw new Error(`API Key không hợp lệ hoặc không có quyền truy cập (${apiMessage}).`);
        }
        throw new Error(`Không thể tải danh sách model: ${apiMessage}`);
    }

    const rawModels = Array.isArray(payload?.models) ? payload.models : [];
    const usableModels = rawModels
        .filter((m) => {
            const methods = Array.isArray(m.supportedGenerationMethods)
                ? m.supportedGenerationMethods
                : [];
            const id = (m.name || "").replace(/^models\//, "");
            if (!methods.includes("generateContent")) return false;
            if (!/gemini/i.test(id)) return false;
            if (EXCLUDED_MODEL_PATTERNS.some((re) => re.test(id))) return false;
            return true;
        })
        .map((m) => {
            const value = (m.name || "").replace(/^models\//, "");
            const displayName = m.displayName && m.displayName !== value
                ? `${m.displayName} (${value})`
                : value;
            return { value, label: displayName };
        })
        .sort((a, b) => {
            // Prefer newer versions & non-preview flash models near the top
            const score = (id) => {
                let s = 0;
                const verMatch = id.match(/gemini-(\d+(?:\.\d+)?)/i);
                if (verMatch) s += parseFloat(verMatch[1]) * 100;
                if (/flash/i.test(id)) s += 20;
                if (/lite/i.test(id)) s += 5;
                if (/exp|preview/i.test(id)) s -= 15;
                if (/latest/i.test(id)) s += 10;
                return s;
            };
            return score(b.value) - score(a.value);
        });

    if (usableModels.length === 0) {
        throw new Error("Không tìm thấy model Gemini hỗ trợ tạo nội dung cho API Key này.");
    }

    return usableModels;
}

const buildSanitizedCV = (cvData) => ({
    personal: {
        fullName: cvData.personal?.fullName || "",
        profession: cvData.personal?.profession || "",
    },
    profile: cvData.profile || [],
    skills: (cvData.skills || []).map((s) => s.name).filter(Boolean),
    certificates: (cvData.certificates || []).map((c) => c.title).filter(Boolean),
    education: (cvData.education || []).map((e) => ({
        title: e.title,
        course: e.course,
        times: e.times,
    })),
    experiences: (cvData.experiences || []).map((exp) => ({
        id: exp.id,
        title: exp.title,
        times: exp.times,
        position: exp.position,
        highlights: exp.highlights || [],
    })),
    projects: (cvData.projects || []).map((proj) => ({
        id: proj.id,
        name: proj.name,
        times: proj.times,
        role: proj.role,
        highlights: proj.highlights || [],
    })),
});

const parseGeminiJson = (rawText) => {
    const trimmed = (rawText || "").trim();
    const cleaned = trimmed
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    return JSON.parse(cleaned);
};

export async function analyzeJDAndTailorCV({ apiKey, model, jdText, cvData }) {
    if (!apiKey || !apiKey.trim()) {
        throw new Error("Vui lòng nhập Google Gemini API Key trước khi phân tích.");
    }
    if (!model || !model.trim()) {
        throw new Error("Vui lòng tải và chọn một model Gemini khả dụng trước khi phân tích.");
    }
    if (!jdText || !jdText.trim()) {
        throw new Error("Vui lòng dán nội dung JD cần phân tích.");
    }

    const sanitizedCV = buildSanitizedCV(cvData);
    const hasExistingExp = sanitizedCV.experiences.length > 0;

    const experienceRule = hasExistingExp
        ? `- CV hiện tại đã có ${sanitizedCV.experiences.length} công ty. Hãy giữ nguyên "id" của các công ty hiện có và bổ sung thêm công ty mẫu nếu chưa đủ 3 công ty (tổng tối thiểu 3 công ty phù hợp JD).`
        : `- CV hiện tại đang trống: BẮT BUỘC tạo ĐÚNG 3 công ty mẫu chuyên nghiệp, thực tế và bám sát JD (ví dụ: 1 công ty gần đây nhất 2023 - Present / 2023 - nay, 1 công ty giai đoạn 2020 - 2023, 1 công ty giai đoạn 2018 - 2020) cùng 2 dự án tiêu biểu phù hợp JD để người dùng có ngay một bộ CV hoàn chỉnh và chỉ cần chỉnh lại tên công ty thực tế.`;

    const prompt = `Bạn là chuyên gia tuyển dụng kỹ thuật cấp cao (Senior Technical Recruiter) và chuyên gia tối ưu CV chuẩn ATS.

Nhiệm vụ:
1. Phân tích kỹ bản mô tả công việc (JD) bên dưới: xác định vị trí mục tiêu, chấm điểm mức độ phù hợp (0-100), từ khóa ATS đã khớp / còn thiếu và gợi ý cải thiện (viết phần phân tích bằng Tiếng Việt).
2. Tạo nội dung CV SONG NGỮ (cả bản Tiếng Anh "en" và bản Tiếng Việt "vi" tương ứng 1-1 theo từng mục, từng dòng) sao cho phù hợp tối đa với JD.

Quy tắc BẮT BUỘC:
${experienceRule}
- Hai bản "en" và "vi" PHẢI có CÙNG số lượng phần tử và CÙNG "id" ở "experiences", "projects", cùng số dòng trong "profile" và "highlights" để hệ thống i18n chuyển đổi song ngữ chính xác 1-1.
- Mỗi dòng trong "profile" và "highlights" bắt đầu bằng dấu "- " (gạch ngang và 1 dấu cách).
- Nội dung ngắn gọn, sắc bén, có động từ hành động và định lượng kết quả để vừa đẹp trên khổ giấy A4.

Trả về DUY NHẤT một JSON hợp lệ (không thêm văn bản ngoài JSON) theo đúng cấu trúc sau:
{
  "analysis": {
    "matchScore": 78,
    "roleTitle": "Tên vị trí từ JD",
    "summary": "Nhận xét ngắn gọn 2-3 câu bằng Tiếng Việt",
    "matchedKeywords": ["từ khóa đã có"],
    "missingKeywords": ["từ khóa quan trọng cần nhấn mạnh"],
    "recommendations": ["Gợi ý cụ thể 1", "Gợi ý cụ thể 2", "Gợi ý cụ thể 3"]
  },
  "tailoredCV": {
    "en": {
      "profession": "Target Job Title in English",
      "profile": [
        "- Concise professional summary tailored to the JD in English"
      ],
      "experiences": [
        {
          "id": "exp-1",
          "title": "Sample Tech Company 1 (Update Name)",
          "times": "2023 - Present",
          "position": "Senior Position matching JD",
          "highlights": [
            "- Impactful bullet point with measurable outcome"
          ]
        },
        {
          "id": "exp-2",
          "title": "Sample Tech Company 2 (Update Name)",
          "times": "2020 - 2023",
          "position": "Mid/Senior Position matching JD",
          "highlights": [
            "- Impactful bullet point aligned with JD"
          ]
        },
        {
          "id": "exp-3",
          "title": "Sample Tech Company 3 (Update Name)",
          "times": "2018 - 2020",
          "position": "Engineer Position",
          "highlights": [
            "- Foundational achievement aligned with JD"
          ]
        }
      ],
      "projects": [
        {
          "id": "proj-1",
          "name": "Key Project Name",
          "times": "2023 - Present",
          "role": "Lead / Core Engineer",
          "highlights": [
            "- Project scope, architecture, and measurable impact"
          ]
        }
      ]
    },
    "vi": {
      "profession": "Chức danh mục tiêu bằng Tiếng Việt",
      "profile": [
        "- Đoạn giới thiệu bản thân súc tích bằng Tiếng Việt tương ứng 1-1 với bản en"
      ],
      "experiences": [
        {
          "id": "exp-1",
          "title": "Công ty Công nghệ Mẫu 1 (Cập nhật tên)",
          "times": "2023 - nay",
          "position": "Vị trí Senior phù hợp JD",
          "highlights": [
            "- Mô tả thành tựu tương ứng 1-1 bằng Tiếng Việt"
          ]
        },
        {
          "id": "exp-2",
          "title": "Công ty Công nghệ Mẫu 2 (Cập nhật tên)",
          "times": "2020 - 2023",
          "position": "Vị trí Mid/Senior phù hợp JD",
          "highlights": [
            "- Mô tả thành tựu tương ứng 1-1 bằng Tiếng Việt"
          ]
        },
        {
          "id": "exp-3",
          "title": "Công ty Công nghệ Mẫu 3 (Cập nhật tên)",
          "times": "2018 - 2020",
          "position": "Kỹ sư",
          "highlights": [
            "- Mô tả thành tựu tương ứng 1-1 bằng Tiếng Việt"
          ]
        }
      ],
      "projects": [
        {
          "id": "proj-1",
          "name": "Tên Dự Án Tiêu Biểu",
          "times": "2023 - nay",
          "role": "Vai trò chính",
          "highlights": [
            "- Mô tả đóng góp và kết quả dự án tương ứng 1-1 bằng Tiếng Việt"
          ]
        }
      ]
    }
  }
}

=== JD ===
${jdText.trim()}

=== CV HIỆN TẠI (JSON) ===
${JSON.stringify(sanitizedCV, null, 2)}
`;

    const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

    let response;
    try {
        response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [{ text: prompt }],
                    },
                ],
                generationConfig: {
                    temperature: 0.35,
                    responseMimeType: "application/json",
                },
            }),
        });
    } catch (networkErr) {
        throw new Error("Không thể kết nối tới Google Gemini API. Vui lòng kiểm tra mạng.");
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
        const apiMessage = payload?.error?.message || `Lỗi HTTP ${response.status}`;
        if (response.status === 400 || response.status === 403) {
            throw new Error(`API Key không hợp lệ hoặc không có quyền truy cập (${apiMessage}).`);
        }
        if (response.status === 429) {
            throw new Error("API Key đã vượt giới hạn lượt gọi (Rate Limit). Vui lòng thử lại sau ít phút.");
        }
        throw new Error(`Lỗi Gemini API: ${apiMessage}`);
    }

    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
        throw new Error("Gemini không trả về nội dung. Vui lòng thử lại.");
    }

    try {
        const parsed = parseGeminiJson(rawText);
        if (!parsed || !parsed.analysis || !parsed.tailoredCV) {
            throw new Error("Thiếu dữ liệu analysis hoặc tailoredCV.");
        }
        // Normalize bilingual structure { en, vi }
        if (!parsed.tailoredCV.en && !parsed.tailoredCV.vi) {
            parsed.tailoredCV = {
                en: parsed.tailoredCV,
                vi: parsed.tailoredCV,
            };
        } else {
            parsed.tailoredCV = {
                en: parsed.tailoredCV.en || parsed.tailoredCV.vi,
                vi: parsed.tailoredCV.vi || parsed.tailoredCV.en,
            };
        }
        return parsed;
    } catch (parseErr) {
        throw new Error("Không thể đọc kết quả JSON từ Gemini. Vui lòng thử phân tích lại.");
    }
}
