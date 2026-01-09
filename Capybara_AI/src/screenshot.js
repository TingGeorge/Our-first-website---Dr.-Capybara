const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');

const app = express();
const port = 3010;

app.use(express.json({ limit: "10mb" }));
app.use(cors());

function bufferToFullDataUrl(imageBuffer, mimeType = "image/jpeg") {
    const base64 = imageBuffer.toString("base64");
    return `data:${mimeType};base64,${base64}`;
}

/*  Before capturing, 
    rotate the human model to get the forward(face to me) and backward(back to me) view.  */
app.post("/capture", async (req, res) => {
    const { url, cssSelector, width, height, points } = req.body;
    let browser = null;

    try {
        browser = await puppeteer.launch({
            headless: true,
            args: [
                '--enable-webgl',
                '--no-sandbox',
                '--disable-setuid-sandbox'
            ]
        });

        const page = await browser.newPage();

        await page.setViewport({
            width: width || 1920,
            height: height || 1080
        });

        // Navigate to actual URL so model-viewer can load GLB files
        await page.goto(url, { waitUntil: 'networkidle0' });

        // Wait for model-viewer to fully load the 3D model
        await page.waitForFunction(() => {
            const viewer = document.querySelector('#human_model');
            viewer.removeAttribute("auto-rotate");
            viewer.setAttribute("camera-orbit", "180deg");
            return viewer && viewer.modelIsVisible;
        }, { timeout: 10000 });

        // Inject points into the model-viewer
        if (points && points.length > 0) {
            // page.evaluate() -> Execute JavaScript in the browser page context 
            await page.evaluate((pointsData) => {
                const viewer = document.querySelector('#human_model');

                pointsData.forEach((pointData, index) => {  //  pointData ??
                    const slotName = `hotspot_injected_${index + 1}`;

                    const point = document.createElement('button');
                    point.classList.add('point');
                    point.slot = slotName;
                    point.dataset.position = pointData.position;
                    point.dataset.normal = pointData.normal;

                    viewer.appendChild(point);
                });
            }, points);
        }

        // Extra delay for rendering to complete
        await new Promise(resolve => setTimeout(resolve, 1000));

        const element = await page.$(cssSelector);
        if (!element) throw new Error("Container not found");

        // Get the forward view of the human model.
        const forwardBuffer = await element.screenshot({
            type: "jpeg",
            quality: 60,
        });

        // Get the backward view of the human model.
        await page.evaluate(() => {
            const viewer = document.querySelector('#human_model');
            viewer.setAttribute("camera-orbit", "0deg");
        });
        await new Promise(resolve => setTimeout(resolve, 1000));  // ??

        const backwardBuffer = await element.screenshot({
            type: "jpeg",
            quality: 60,
        });

        const forwardFullDataUrl = bufferToFullDataUrl(forwardBuffer);
        const backwardFullDataUrl = bufferToFullDataUrl(backwardBuffer);

        res.setHeader("Content-Type", "application/json");
        res.send({
            forwardScreenshot: forwardFullDataUrl,
            backwardScreenshot: backwardFullDataUrl
        });
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (browser) await browser.close();
    }
});

app.listen(port, () => {
    console.log(`Instant Screenshot Service running on port ${port}`);
});