const { test, expect } = require("@playwright/test");
import path, { dirname } from 'path';



test("Upload Resume Test", async ({ page }) => {

    await page.goto("https://www.naukri.com/nlogin/login");


    await page.locator("//input[@id='usernameField']").fill("tusharpotdar99@gmail.com");
    await page.locator("//input[@id='passwordField']").fill("TushN@1999");
    await page.locator("//button[normalize-space()='Login']").click();
    await page.waitForLoadState("load");

    await page.locator("//a[normalize-space()='View profile']").click();


    const filePath = path.join(__dirname, "../test-data/Tushar_Potdar_Resume_Nov_2026.pdf");

    await page.locator("(//input[@type='file'])[1]").setInputFiles(filePath);

    // await expect(page.locator("//p[@class='head']")).toBeVisible();

    await expect(page.locator("//p[text()='Success']")).toBeVisible();

    await expect(page.locator("//p[@class='head']")).toContainText('Success');

    await expect(page.locator("//p[@class='msg']")).toBeVisible();

    await expect(page.locator("//p[@class='msg']")).toContainText("Resume has been successfully uploaded.");


})
