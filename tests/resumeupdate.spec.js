import dotenv from 'dotenv';
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

test.use({
    channel: 'chrome',
    headless: true,
    viewport: { width: 1366, height: 768 },
    userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    launchOptions: {
        args: [
            '--headless=new',
            '--disable-blink-features=AutomationControlled',
        ],
    },
});

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createTimestampedResumeCopy(originalFilePath, includeYear = false) {
    const now = new Date();

    // Extract IST date/time parts so GitHub Actions (UTC) matches India time
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        month: 'short', // e.g., Jan
        day: 'numeric', // e.g., 2 (use '2-digit' for 02)
        year: 'numeric', // e.g., 2027
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(now);

    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    const month = get('month');
    const day = get('day');
    const year = get('year');
    const hour = get('hour') === '24' ? '00' : get('hour');
    const minute = get('minute');

    // Matches Tushar_Potdar_Resume_Jan21230.docx (or adds year if includeYear = true)
    const suffix = includeYear
        ? `${month}${day}${year}_${hour}${minute}`
        : `${month}${day}${hour}${minute}`;

    const dir = path.dirname(originalFilePath);
    const ext = path.extname(originalFilePath); // preserves .docx automatically
    const newFilePath = path.join(dir, `Tushar_Potdar_Resume_${suffix}${ext}`);

    fs.copyFileSync(originalFilePath, newFilePath);
    return newFilePath;
}

test('Upload Resume Once', async ({ page }) => {
    test.setTimeout(120_000);

    const email = process.env.NAUKRI_EMAIL;
    const password = process.env.NAUKRI_PASSWORD;
    const originalResumePath = path.resolve(__dirname, '../test-data/Tushar_Potdar_Resume_Dec_2026.docx');

    // 1. Fail fast with clear messages before opening the browser
    if (!email || !password) {
        throw new Error('NAUKRI_EMAIL or NAUKRI_PASSWORD environment variables are missing!');
    }
    if (!fs.existsSync(originalResumePath)) {
        throw new Error(`Resume file not found at: ${originalResumePath}`);
    }

    // Create timestamped copy (set second arg to true if you want the year included)
    const tempResumePath = createTimestampedResumeCopy(originalResumePath, false);
    console.log(`Prepared temporary resume: ${path.basename(tempResumePath)}`);

    try {
        // 2. Automatically dismiss unexpected popups/overlays whenever they appear
        const closePopup = page.locator('span.crossIcon, button.close, .ni-gnb-icn-cross').first();
        await page.addLocatorHandler(closePopup, async () => {
            await closePopup.click({ timeout: 3000 }).catch(() => { });
        });

        // 3. Navigate & log in using resilient locators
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

        // Resilient toast locators
        const successToast = page.getByText(/Resume has been successfully uploaded/i);
        const successHeading = page.locator('p.head').filter({ hasText: /Success/i });

        // 6. Single upload
        console.log('Starting single resume upload...');
        await fileInput.setInputFiles([]);
        await fileInput.setInputFiles(tempResumePath);

        await expect(successToast).toBeVisible({ timeout: 25_000 });
        await expect(successHeading).toBeVisible({ timeout: 5_000 });
        console.log(`Upload succeeded with file: ${path.basename(tempResumePath)}`);

        // Wait briefly for UI to settle and save proof screenshot
        await expect(successToast).toBeHidden({ timeout: 15_000 }).catch(() => { });
        fs.mkdirSync(path.join(process.cwd(), 'test-results'), { recursive: true });
        await page.screenshot({ path: 'test-results/uploaded-resume-proof.png', fullPage: true });
    } finally {
        // 7. Always delete the temporary renamed copy, even if the test fails
        if (fs.existsSync(tempResumePath)) {
            fs.unlinkSync(tempResumePath);
            console.log(`Cleaned up temporary file: ${path.basename(tempResumePath)}`);
        }
    }
});