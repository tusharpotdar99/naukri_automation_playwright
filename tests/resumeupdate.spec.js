import dotenv from 'dotenv';
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test('Upload Resume Multiple Times', async ({ page }) => {
    // 3 minutes gives enough room for 5 uploads + waits on slower CI runners
    test.setTimeout(180_000);

    const email = process.env.NAUKRI_EMAIL;
    const password = process.env.NAUKRI_PASSWORD;
    const uploadCount = Number(process.env.UPLOAD_COUNT) || 5;
    const resumePath = path.join(__dirname, '../test-data/Tushar_Potdar_Resume_Nov_2026.pdf');

    // 1. Fail fast with clear messages before opening the browser
    if (!email || !password) {
        throw new Error('NAUKRI_EMAIL or NAUKRI_PASSWORD environment variables are missing!');
    }
    if (!fs.existsSync(resumePath)) {
        throw new Error(`Resume file not found at: ${resumePath}`);
    }

    // 2. Automatically dismiss unexpected popups/overlays whenever they appear
    const closePopup = page.locator("span.crossIcon, button.close, .ni-gnb-icn-cross").first();
    await page.addLocatorHandler(closePopup, async () => {
        await closePopup.click({ timeout: 3000 }).catch(() => { });
    });

    // 3. Navigate & log in using resilient locators
    // await page.goto('https://www.naukri.com/nlogin/login', { waitUntil: 'domcontentloaded' });
    await page.goto('https://www.naukri.com/nlogin/login');


    const emailInput = page.locator('#usernameField');
    await expect(emailInput).toBeVisible({ timeout: 30_000 });
    await emailInput.fill(email);

    await page.locator('#passwordField').fill(password);
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    // 4. Open profile page
    const viewProfileLink = page.getByRole('link', { name: /view profile/i });
    await expect(viewProfileLink).toBeVisible({ timeout: 30_000 });
    await viewProfileLink.click();

    // 5. Wait for the upload input to exist in the DOM (hidden inputs are attached, not visible)
    const fileInput = page.locator("input[type='file']").first();
    await expect(fileInput).toBeAttached({ timeout: 30_000 });

    // Resilient toast locators (text-based regex handles minor whitespace/casing changes)
    const successToast = page.getByText(/Resume has been successfully uploaded/i);
    const successHeading = page.locator('p.head').filter({ hasText: /Success/i });

    for (let i = 1; i <= uploadCount; i++) {
        console.log(`Starting upload attempt #${i} of ${uploadCount}`);

        // Clearing the input first helps ensure the 'change' event fires reliably on repeat uploads
        await fileInput.setInputFiles([]);
        await fileInput.setInputFiles(resumePath);

        // Increased timeout fixes the 5s default failure on slow uploads
        await expect(successToast).toBeVisible({ timeout: 25_000 });
        await expect(successHeading).toBeVisible({ timeout: 5_000 });

        console.log(`Upload attempt #${i} succeeded`);

        // Wait for the toast to disappear before starting the next upload
        await expect(successToast).toBeHidden({ timeout: 15_000 });
    }

    // Ensure the directory exists before saving proof screenshot
    fs.mkdirSync(path.join(process.cwd(), 'test-results'), { recursive: true });
    await page.screenshot({ path: 'test-results/uploaded-resume-proof.png', fullPage: true });
});