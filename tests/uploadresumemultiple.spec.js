const { test, expect } = require("@playwright/test");
const path = require('path');



test("Upload Resume Multiple Times", async ({ page }) => {

    test.setTimeout(90_000);
    await page.goto("https://www.naukri.com/nlogin/login");


    await page.locator("//input[@id='usernameField']").fill("tusharpotdar99@gmail.com");
    await page.locator("//input[@id='passwordField']").fill("TushN@1999");
    await page.locator("//button[normalize-space()='Login']").click();
    await page.waitForLoadState("load");
    await page.locator("//a[normalize-space()='View profile']").click();


    const filePath = path.join(__dirname, "../test-data/Tushar_Potdar_Resume_Nov_2026.pdf");
    const fileInput = page.locator("(//input[@type='file'])[1]");
    const successHead = page.locator("//p[@class='head']");
    const successMsg = page.locator("//p[@class='msg']");

    const uploadCount = 3;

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


})
