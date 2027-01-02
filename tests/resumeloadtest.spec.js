import dotenv from 'dotenv';
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Real Chrome headless config (works locally & in GitHub Actions)
test.use({
    channel: 'chrome',
    headless: true,
    video: 'off',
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

function getISTTimestamps() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short', // e.g., Jan
        year: 'numeric', // e.g., 2027
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).formatToParts(now);

    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    const day = get('day');
    const month = get('month');
    const year = get('year');
    const hour = get('hour') === '24' ? '00' : get('hour');
    const minute = get('minute');
    const second = get('second');

    return {
        // Screenshot name format: 02Jan2027_12_57
        fileStamp: `${day}${month}${year}_${hour}_${minute}`,
        // Text log format: 02 Jan 2027 12:57:05 IST
        logStamp: `${day} ${month} ${year} ${hour}:${minute}:${second} IST`,
    };
}

function appendUploadLog(logFilePath, { logStamp, status, resumeName, screenshotName, details }) {
    const line = `[${logStamp}] | ${status} | File: ${resumeName} | Screenshot: ${screenshotName} | ${details}\n`;
    fs.appendFileSync(logFilePath, line, 'utf8');
}

async function dismissPopups(page) {
    await page.keyboard.press('Escape').catch(() => { });
    const buttons = page.locator(
        'span.crossIcon, .crossIcon, button.close, .ni-gnb-icn-cross, [aria-label*="close" i]'
    );
    const count = await buttons.count();
    for (let i = 0; i < count; i++) {
        const btn = buttons.nth(i);
        if (await btn.isVisible().catch(() => false)) {
            await btn.click({ timeout: 2000 }).catch(() => { });
        }
    }
}

test('Upload Resume Once', async ({ page }) => {
    test.setTimeout(120_000);

    const email = process.env.NAUKRI_EMAIL;
    const password = process.env.NAUKRI_PASSWORD;
    const resumePath = path.resolve(__dirname, '../test-data/Tushar_Potdar_Resume_Dec_2026.docx');
    const resumeName = path.basename(resumePath);

    const resultsDir = path.join(process.cwd(), 'test-results');
    fs.mkdirSync(resultsDir, { recursive: true });

    const logFilePath = path.join(resultsDir, 'resume_upload_log.txt');
    const { fileStamp, logStamp } = getISTTimestamps();
    const screenshotName = `Resume_upload_${fileStamp}.png`;
    const screenshotPath = path.join(resultsDir, screenshotName);

    if (!email || !password) {
        appendUploadLog(logFilePath, {
            logStamp,
            status: 'FAILED',
            resumeName,
            screenshotName: 'N/A',
            details: 'NAUKRI_EMAIL or NAUKRI_PASSWORD missing',
        });
        throw new Error('NAUKRI_EMAIL or NAUKRI_PASSWORD environment variables are missing!');
    }
    if (!fs.existsSync(resumePath)) {
        appendUploadLog(logFilePath, {
            logStamp,
            status: 'FAILED',
            resumeName,
            screenshotName: 'N/A',
            details: `Resume file not found at ${resumePath}`,
        });
        throw new Error(`Resume file not found at: ${resumePath}`);
    }

    try {
        const closePopup = page.locator('span.crossIcon, button.close, .ni-gnb-icn-cross').first();
        await page.addLocatorHandler(closePopup, async () => {
            await closePopup.click({ timeout: 3000 }).catch(() => { });
        });

        await page.goto('https://www.naukri.com/nlogin/login', { waitUntil: 'domcontentloaded' });

        const emailInput = page.locator('#usernameField');
        await expect(emailInput).toBeVisible({ timeout: 30_000 });
        await emailInput.fill(email);

        await page.locator('#passwordField').fill(password);
        await page.getByRole('button', { name: 'Login', exact: true }).click();

        const viewProfileLink = page.getByRole('link', { name: /view profile/i });
        if (await viewProfileLink.isVisible({ timeout: 10_000 }).catch(() => false)) {
            await viewProfileLink.click();
        } else {
            await page.goto('https://www.naukri.com/mnjuser/profile', { waitUntil: 'domcontentloaded' });
        }
        await dismissPopups(page);

        const fileInput = page.locator("input[type='file']").first();
        await expect(fileInput).toBeAttached({ timeout: 30_000 });

        const successToast = page.getByText(/Resume has been successfully uploaded/i);
        const successHeading = page.locator('p.head').filter({ hasText: /Success/i });

        console.log(`Starting single resume upload: ${resumeName}`);
        await fileInput.setInputFiles([]);
        await fileInput.setInputFiles(resumePath);

        await expect(successToast).toBeVisible({ timeout: 25_000 });
        await expect(successHeading).toBeVisible({ timeout: 5_000 });
        console.log('Resume upload succeeded');

        await expect(successToast).toBeHidden({ timeout: 15_000 }).catch(() => { });

        // Success screenshot & log entry
        await page.screenshot({ path: screenshotPath, fullPage: true });
        appendUploadLog(logFilePath, {
            logStamp,
            status: 'SUCCESS',
            resumeName,
            screenshotName,
            details: 'Uploaded 1 time successfully',
        });
    } catch (error) {
        // Failed screenshot & log entry
        await page.screenshot({ path: screenshotPath, fullPage: true }).catch(() => { });
        appendUploadLog(logFilePath, {
            logStamp,
            status: 'FAILED',
            resumeName,
            screenshotName,
            details: error.message.replace(/\s+/g, ' ').slice(0, 200),
        });
        throw error;
    }
});