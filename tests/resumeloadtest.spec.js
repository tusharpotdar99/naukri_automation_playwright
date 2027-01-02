import dotenv from 'dotenv';
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ quiet: true });

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test.use({
    channel: 'chrome',
    headless: true,
    video: 'off',
    viewport: { width: 1366, height: 768 },
    launchOptions: {
        args: ['--headless=new', '--disable-blink-features=AutomationControlled'],
    },
});

function getStamp() {
    const p = Object.fromEntries(
        new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).formatToParts(new Date()).map(({ type, value }) => [type, value])
    );
    const hr = p.hour === '24' ? '00' : p.hour;
    return {
        file: `${p.day}${p.month}${p.year}_${hr}_${p.minute}`,
        log: `${p.day} ${p.month} ${p.year} ${hr}:${p.minute} IST`,
    };
}

test('Upload Resume Once', async ({ page }) => {
    const email = process.env.NAUKRI_EMAIL;
    const password = process.env.NAUKRI_PASSWORD;
    const resumePath = path.resolve(__dirname, '../test-data/Tushar_Potdar_Resume_Dec_2026.docx');

    if (!email || !password) throw new Error('Missing NAUKRI_EMAIL or NAUKRI_PASSWORD');
    if (!fs.existsSync(resumePath)) throw new Error(`Resume not found: ${resumePath}`);

    const resultsDir = path.join(process.cwd(), 'test-results');
    fs.mkdirSync(resultsDir, { recursive: true });

    const stamp = getStamp();
    const screenshotName = `Resume_upload_${stamp.file}.png`;
    const screenshotPath = path.join(resultsDir, screenshotName);
    const logPath = path.join(resultsDir, 'resume_upload_log.txt');

    const writeLog = (status, note) =>
        fs.appendFileSync(logPath, `[${stamp.log}] ${status} | ${screenshotName} | ${note}\n`);

    try {
        // 1. Login
        await page.goto('https://www.naukri.com/nlogin/login', { waitUntil: 'domcontentloaded' });
        await page.locator('#usernameField').fill(email);
        await page.locator('#passwordField').fill(password);
        await page.getByRole('button', { name: 'Login', exact: true }).click();

        // 2. Open profile & clear any chat/popup
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(3000);
        await page.keyboard.press('Escape').catch(() => { });
        await page.goto('https://www.naukri.com/mnjuser/profile', { waitUntil: 'domcontentloaded' });

        // 3. Upload resume once
        const fileInput = page.locator("input#attachCV, input[type='file']").first();
        await fileInput.waitFor({ state: 'attached', timeout: 30_000 });
        await fileInput.setInputFiles(resumePath);

        await expect(page.getByText(/Resume has been successfully uploaded/i)).toBeVisible({ timeout: 25_000 });

        await page.screenshot({ path: screenshotPath, fullPage: true });
        writeLog('SUCCESS', path.basename(resumePath));
    } catch (err) {
        await page.screenshot({ path: screenshotPath, fullPage: true }).catch(() => { });
        writeLog('FAILED', err.message.replace(/\s+/g, ' ').slice(0, 120));
        throw err;
    }
});