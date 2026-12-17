let html2pdfModulePromise = null;
let isGenerating = false;

const loadHtml2Pdf = async () => {
    if (!html2pdfModulePromise) {
        html2pdfModulePromise = import("html2pdf.js").then((mod) => mod.default || mod);
    }
    return html2pdfModulePromise;
};

const waitForNextPaint = () =>
    new Promise((resolve) => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });

const waitForAssetsReady = async (container) => {
    if (document.fonts && document.fonts.ready) {
        try {
            await document.fonts.ready;
        } catch (err) {
            // Ignore font readiness errors
        }
    }

    const images = Array.from(container.querySelectorAll("img"));
    await Promise.all(
        images.map((img) => {
            if (img.complete && img.naturalWidth > 0) {
                return typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve();
            }
            return new Promise((resolve) => {
                const done = () => resolve();
                img.addEventListener("load", done, { once: true });
                img.addEventListener("error", done, { once: true });
                setTimeout(done, 2000);
            });
        })
    );
};

const sanitizeFilename = (name) => {
    if (!name || typeof name !== "string") return "bachdangtuan-cv.pdf";
    const slug = name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return slug ? `${slug}-cv.pdf` : "bachdangtuan-cv.pdf";
};

const generateResume = async ({ filename } = {}) => {
    const areaCV = document.getElementById("area-cv");
    if (!areaCV) return;

    const [html2pdf] = await Promise.all([
        loadHtml2Pdf(),
        waitForAssetsReady(areaCV),
    ]);

    const opt = {
        margin: [8, 8, 8, 8],
        filename: filename || "bachdangtuan-cv.pdf",
        image: { type: "jpeg", quality: 0.95 },
        pagebreak: {
            mode: ["css", "legacy"],
            avoid: [
                ".certificateRS__container",
                ".experienceRS__title",
                ".experienceRS__description",
                ".educationRS__content",
                ".homeRS__container",
                ".socialRS__container",
                ".skillsRS__name",
                ".sectionRS-title",
            ],
        },
        html2canvas: {
            scale: 2,
            useCORS: true,
            logging: false,
        },
        jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait",
            compress: true,
        },
    };

    await html2pdf().set(opt).from(areaCV).save();
};

const clickGene = async ({ fullName } = {}) => {
    if (isGenerating) return;
    isGenerating = true;

    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;

    document.body.classList.add("scale-cv");
    try {
        await waitForNextPaint();
        await generateResume({ filename: sanitizeFilename(fullName) });
    } finally {
        document.body.classList.remove("scale-cv");
        window.scrollTo(prevScrollX, prevScrollY);
        isGenerating = false;
    }
};

export { clickGene, generateResume, loadHtml2Pdf };
