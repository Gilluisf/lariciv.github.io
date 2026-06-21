const { Paged } = window;

function buildIndex({ selector, containerSelector, bindScroll = false }) {
	const { createDottedTitle } = document;

	const container = document.body.querySelector(containerSelector);
	if (!container) return;

	const items = document.body.querySelectorAll(selector);

	items.forEach((item) => {
		const displayText = item.textContent;

		let pageElement = item.closest(".pagedjs_page");

		let pageNumber =
			pageElement?.querySelector(".pagedjs_margin-bottom-right-corner-holder")
				?.innerText || 0;

		const entry = createDottedTitle(displayText, pageNumber ?? "", container);
		entry.style.cursor = "pointer";

		if (bindScroll) {
			pageElement?.addEventListener("click", () => {
				entry.scrollIntoView();
			});
		}
	});
}

function buildAllIndexes() {
	buildIndex({
		selector: "h1",
		containerSelector: "#table-of-headings",
		bindScroll: true,
	});

	buildIndex({
		selector: "h2",
		containerSelector: "#table-of-figures",
	});

	buildIndex({
		selector: "h3",
		containerSelector: "#table-of-charts",
	});

	buildIndex({
		selector: "h4",
		containerSelector: "#table-of-tables",
	});
}
var cachePages;
class MyHandler extends Paged.Handler {
	async afterPreview(pages) {
		cachePages = pages;

		//Remove tab space from splitted paragraphs
		document
			.querySelectorAll("p[data-split-from]")
			.forEach((e) => (e.style.textIndent = null));
		// 1. Split DOM

		buildAllIndexes();

		//if (document.preview) downloadPdf(pages);

		if (document.onRenderPages) document.onRenderPages();
	}

	afterPageLayout(pageFragment, page) {
		let { config } = document;
		if (!config.pageNumbers) return;
		// pageFragment = DOM of the page
		const hasTextualElement = pageFragment.querySelector(".textual-element");

		const footer = pageFragment.querySelector(
			".pagedjs_margin-bottom-right-corner-holder",
		);

		if (!footer) return;

		if (!hasTextualElement) {
			//footer.textContent = "";
		} else {
			// ensure numbering still works
			footer.textContent = page.position;
		}
	}
}

Paged.registerHandlers(MyHandler);

/* =========================
   JS PDF EXPORT (IMPORTANT)
   ========================= */
/*
async function renderChunkToPDF(element) {
	const { jsPDF } = window.jspdf;
	const html2canvas = window.html2canvas;

	const doc = new jsPDF({
		unit: "mm",
		format: "a4",
	});

	return new Promise((resolve, reject) => {
		setTimeout(reject, 10e3);
		doc.html(element, {
			callback: function (pdf) {
				resolve(pdf.output("arraybuffer"));
			},
			width: 210,
			windowWidth: element.scrollWidth,
		});
	});

	// fail-safe timeout (cleared on success)
	let timeoutId;

	try {
		const canvas = await Promise.race([
			html2canvas(element, {
				useCORS: true,
				logging: true,
				scale: 2, // important: improves text sharpness
				//windowWidth: element.scrollWidth,
			}),
			new Promise((_, reject) => {
				timeoutId = setTimeout(() => reject("Erro ao gerar pdf"), 4000);
			}),
		]);

		clearTimeout(timeoutId);

		const imgData = canvas.toDataURL("image/jpeg");

		const pageWidth = 210;
		const pageHeight = 297;

		const imgWidth = pageWidth;
		const imgHeight = (canvas.height * imgWidth) / canvas.width;

		let heightLeft = imgHeight;
		let position = 0;

		doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);

		heightLeft -= pageHeight;

		// handle multi-page overflow (important blind spot in your version)
		while (heightLeft > 0) {
			position = heightLeft - imgHeight;
			doc.addPage();
			doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
			heightLeft -= pageHeight;
		}

		return doc.output("arraybuffer");
	} catch (err) {
		throw err;
	}
}

async function mergePDFs(buffers) {
	const { PDFDocument } = PDFLib;
	const mergedPdf = await PDFDocument.create();

	for (const buffer of buffers) {
		const pdf = await PDFDocument.load(buffer);
		const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());

		pages.forEach((p) => mergedPdf.addPage(p));
	}
	debugger;
	return mergedPdf.save();
}
async function downloadPdf(pagesArg) {
	// 2. Render each chunk
	const buffers = [];
	const pages = pagesArg || cachePages;
	for (const chunk of pages) {
		const buffer = await renderChunkToPDF(chunk.element);
		buffers.push(buffer);
	}

	// 3. Merge
	const finalPdfBytes = await mergePDFs(buffers);

	const blob = new Blob([finalPdfBytes], { type: "application/pdf" });

	document.onCreateFile(blob);
}*/
