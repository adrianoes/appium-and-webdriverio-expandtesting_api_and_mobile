import path from 'path';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
import { JSONReporter, HTMLReportGenerator } from 'wdio-json-html-reporter';
import { getCreatedIssueKeys, attachFileToJiraIssue, clearCreatedIssueKeys } from './tests/support/jira-reporter';
dotenv.config();

export const config: WebdriverIO.Config = {
    runner: 'local',
    tsConfigPath: './tsconfig.json',
    port: 4723,

    specs: [
        './tests/specs/**/*.ts'
    ],
    exclude: [],

    maxInstances: 1,

    capabilities: [{
        platformName: 'Android',
        'appium:platformVersion': '10.0',
        'appium:deviceName': 'Pixel_4_API_29',
        'appium:automationName': 'UiAutomator2',
        'appium:app': path.resolve('./apps/apiClient.apk'),
        'appium:adbExecTimeout': 120000,
        'appium:autoGrantPermissions': true,
        'appium:appActivity': 'com.ab.apiclient.ui.Splash',
        'appium:appWaitActivity': 'com.ab.apiclient.ui.Splash,com.ab.apiclient.*,com.ab.apiclient.ui.MainActivity',
        'appium:appWaitDuration': 120000,
        'appium:noReset': true,
        'appium:autoDismissAlerts': true,
        'appium:uiautomator2ServerInstallTimeout': 120000
    }],

    logLevel: 'error',
    bail: 0,
    waitforTimeout: 600000,
    connectionRetryTimeout: 600000,
    connectionRetryCount: 3,

    services: ['appium'],
    framework: 'mocha',
    reporters: [[JSONReporter, { outputFile: './reports/results.json', screenshotOption: 'No' }]],

    mochaOpts: {
        ui: 'bdd',
        timeout: 600000
    },

    onPrepare: function () {
        clearCreatedIssueKeys();
        const reportsDir = path.resolve('./reports');
        if (fs.existsSync(reportsDir)) {
            const files = fs.readdirSync(reportsDir);
            for (const file of files) {
                if (file.endsWith('.json') || file.endsWith('.html')) {
                    fs.unlinkSync(path.join(reportsDir, file));
                }
            }
            const screenshotDir = path.join(reportsDir, 'screenshots');
            if (fs.existsSync(screenshotDir)) {
                for (const f of fs.readdirSync(screenshotDir)) {
                    fs.unlinkSync(path.join(screenshotDir, f));
                }
            }
        }
    },

    beforeTest: async function () {
        const appPath = path.resolve('./apps/apiClient.apk');
        try {
            await driver.removeApp('com.ab.apiclient');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : String(err);
            console.warn('App not installed or already removed:', message);
        }
        await driver.installApp(appPath);
        await driver.execute('mobile: activateApp', { appId: 'com.ab.apiclient' });
        await driver.pause(3000);
    },

    afterTest: async function (_test: unknown, _context: unknown, result: { passed: boolean }) {
        if (!result.passed) {
            try {
                const screenshotBase64 = await driver.takeScreenshot();
                const screenshotDir = path.resolve('./reports/screenshots');
                if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });
                const fileName = `screenshot-${Date.now()}.png`;
                fs.writeFileSync(path.join(screenshotDir, fileName), screenshotBase64, 'base64');
            } catch { /* ignore */ }
        }
        await driver.execute('mobile: terminateApp', { appId: 'com.ab.apiclient' });
    },

    onComplete: async function () {
        try {
            const reportsDir = path.resolve('./reports');
            const screenshotDir = path.join(reportsDir, 'screenshots');
            const jsonFiles = fs.readdirSync(reportsDir).filter(f => f.startsWith('test-report-') && f.endsWith('.json'));

            // Remove empty JSONs (workers with no tests)
            for (const file of jsonFiles) {
                const filePath = path.join(reportsDir, file);
                const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                if (!content.testResults || content.testResults.length === 0) {
                    fs.unlinkSync(filePath);
                }
            }

            // Inject screenshots into JSON test results
            const remainingJsons = fs.readdirSync(reportsDir).filter(f => f.startsWith('test-report-') && f.endsWith('.json'));
            const screenshots = fs.existsSync(screenshotDir)
                ? fs.readdirSync(screenshotDir).filter(f => f.endsWith('.png')).sort()
                : [];

            if (screenshots.length > 0) {
                for (const jsonFile of remainingJsons) {
                    const filePath = path.join(reportsDir, jsonFile);
                    const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                    let screenshotIndex = 0;
                    for (const test of content.testResults) {
                        if (test.status === 'FAILED' && !test.screenshot && screenshotIndex < screenshots.length) {
                            test.screenshot = path.join(screenshotDir, screenshots[screenshotIndex]);
                            screenshotIndex++;
                        }
                    }
                    fs.writeFileSync(filePath, JSON.stringify(content, null, 2));
                }
            }

            const reportPath = path.resolve('./reports/report.html');
            const generator = new HTMLReportGenerator(reportPath);
            await generator.convertJSONFolderToHTML(reportsDir);
            console.log(`HTML report generated: ${reportPath}`);

            const issueKeys = getCreatedIssueKeys();
            if (issueKeys.length > 0) {
                for (const key of issueKeys) {
                    await attachFileToJiraIssue(key, reportPath, 'test-execution-report.html');
                }
                console.log(`HTML report attached to JIRA issues: ${issueKeys.join(', ')}`);
            }
            clearCreatedIssueKeys();
        } catch (err) {
            console.warn('Failed to generate/attach HTML report:', err);
        }
    },
};
