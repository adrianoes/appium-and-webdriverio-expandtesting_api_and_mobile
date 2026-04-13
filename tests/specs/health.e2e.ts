import { execSync } from 'child_process';
import MainPage from '../../pages/main.page';
import ResponsePage from '../../pages/response.page';
import { increasingRequestResponseTimeout, API_MESSAGES } from '../support/commands';
import { reportFailedTest } from '../support/jira-reporter';

describe('health check test', () => {
    it('TC001 - check API health @health @positive', async () => {
        const startTime = Date.now();
        try {
            execSync('adb shell svc wifi disable');
            await driver.pause(5000);

            await increasingRequestResponseTimeout();

            await MainPage.setUrl('https://practice.expandtesting.com/notes/api/health-check');
            await MainPage.addAcceptHeader();
            await MainPage.clickSend();

            const responseJson = await ResponsePage.getResponseJson();

            expect(responseJson.success).toBe(true);
            expect(responseJson.status).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.NOTES_API_RUNNING);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC001 - check API health @health @positive', 'health.e2e.ts', duration, errMsg);
            throw error;
        }
    });
});
