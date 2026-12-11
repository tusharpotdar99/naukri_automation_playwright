import dotenv from 'dotenv';
import { test, expect } from "@playwright/test";
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ quiet: true });
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test("Upload Resume Multiple Times", async ({ page }) => {

    test.setTimeout(90_000);

    const email = process.env.NAUKRI_EMAIL;
    const password = process.env.NAUKRI_PASSWORD;

    if (!email || !password) {
        throw new Error("NAUKRI_EMAIL or NAUKRI_PASSWORD environment variables are missing!");
    }


    await page.goto("https://www.naukri.com/nlogin/login", { waitUntil: "domcontentloaded" });

    await page.waitForTimeout(2000);
    await page.keyboard.press('Escape');

    const closePopup = page.locator("span.crossIcon, button.close, div[class*='cross'], .ni-gnb-icn-cross").first();
    if (await closePopup.isVisible()) {
        await closePopup.click();
    }


    await page.locator("//input[@id='usernameField']").fill(email);
    await page.locator("//input[@id='passwordField']").fill(password);
    await page.locator("//button[normalize-space()='Login']").click();

    const viewProfileBtn = page.locator("//a[normalize-space()='View profile']");
    await viewProfileBtn.waitFor({ state: "visible", timeout: 30000 });
    await viewProfileBtn.click();

    const filePath = path.join(__dirname, "../test-data/Tushar_Potdar_Resume_Nov_2026.pdf");
    const fileInput = page.locator("(//input[@type='file'])[1]");
    const successHead = page.locator("//p[@class='head']");
    const successMsg = page.locator("//p[@class='msg']");

    const uploadCount = process.env.CI ? 5 : 5;

    for (let i = 1; i <= uploadCount; i++) {

        console.log(`Starting upload attempt #${i}`);

        await fileInput.setInputFiles(filePath);

        await expect(successHead).toBeVisible();
        await expect(successHead).toContainText('Success');
        await expect(successMsg).toBeVisible();
        await expect(successMsg).toContainText("Resume has been successfully uploaded.");

        console.log(`Upload attempt #${i} succeeded`);

        await expect(successHead).toBeHidden({ timeout: 10000 });

    }
    await page.screenshot({ path: 'test-results/uploaded-resume-proof.png', fullPage: true });


})
