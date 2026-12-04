const { test, expect } = require("@playwright/test");



test("Upload Resume Test", async ({ page }) => {

    await page.goto("https://www.naukri.com/");

    await page.locator("//a[@id='login_Layer']").click();

    await page.locator("//input[@placeholder='Enter your active Email ID / Username']").fill("tusharpotdar99@gmail.com");

    await page.locator("//input[@placeholder='Enter your password']").fill("TushN@1999");

    await page.locator("//button[normalize-space()='Login']").click();

    await page.locator("//a[normalize-space()='View profile']").click();

    const path = require('path')

    const filePath = path.join(__dirname, "../test-data/Tushar_Potdar_STE_CV_2026.pdf");

    await page.locator("(//input[@type='file'])[1]").setInputFiles(filePath);

    // await expect(page.locator("//p[@class='head']")).toBeVisible();

    await expect(page.locator("//p[text()='Success']")).toBeVisible();

    await expect(page.locator("//p[@class='head']")).toContainText('Success');

    await expect(page.locator("//p[@class='msg']")).toBeVisible();

    await expect(page.locator("//p[@class='msg']")).toContainText("Resume has been successfully uploaded.");


})
