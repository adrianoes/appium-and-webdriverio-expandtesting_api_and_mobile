import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
dotenv.config();

interface JiraConfig {
    baseUrl: string;
    email: string;
    apiToken: string;
    projectKey: string;
    issueType: string;
}

interface TestResult {
    title: string;
    specFile: string;
    duration: number;
    error?: string;
    passed: boolean;
}

function getJiraConfig(): JiraConfig | null {
    const baseUrl = process.env.JIRA_BASE_URL;
    const email = process.env.JIRA_EMAIL;
    const apiToken = process.env.JIRA_API_TOKEN;
    const projectKey = process.env.JIRA_PROJECT_KEY;
    const issueType = process.env.JIRA_ISSUE_TYPE;

    if (!baseUrl || !email || !apiToken || !projectKey || !issueType) {
        return null;
    }

    return { baseUrl, email, apiToken, projectKey, issueType };
}

function stripAnsi(str: string): string {
    return str.replace(/\u001b\[[0-9;]*m/g, '');
}

function truncate(str: string, maxLen = 30000): string {
    return str.length > maxLen ? str.substring(0, maxLen) + '\n... [truncated]' : str;
}

async function jiraCreateIssue(
    config: JiraConfig,
    summary: string,
    description: string,
    labels: string[]
): Promise<string | null> {
    const url = `${config.baseUrl}/rest/api/2/issue`;
    const auth = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');

    const body = {
        fields: {
            project: { key: config.projectKey },
            summary,
            description,
            issuetype: { name: config.issueType },
            labels,
        },
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            console.error(`JIRA issue creation failed: ${response.status} ${response.statusText}`);
            return null;
        }

        const data = await response.json() as { key: string };
        const issueUrl = `${config.baseUrl}/browse/${data.key}`;
        console.log(`JIRA issue created: ${data.key} - ${issueUrl}`);
        return data.key;
    } catch (err) {
        console.error('Failed to create JIRA issue:', err);
        return null;
    }
}

async function jiraAttachFile(
    config: JiraConfig,
    issueKey: string,
    filePath: string,
    fileName: string
): Promise<void> {
    const url = `${config.baseUrl}/rest/api/2/issue/${issueKey}/attachments`;
    const auth = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');

    if (!fs.existsSync(filePath)) return;

    const fileBuffer = fs.readFileSync(filePath);
    const boundary = '----FormBoundary' + Date.now();
    const bodyParts = [
        `--${boundary}\r\n`,
        `Content-Disposition: form-data; name="file"; filename="${fileName}"\r\n`,
        `Content-Type: application/octet-stream\r\n\r\n`,
    ];

    const bodyStart = Buffer.from(bodyParts.join(''));
    const bodyEnd = Buffer.from(`\r\n--${boundary}--\r\n`);
    const fullBody = Buffer.concat([bodyStart, fileBuffer, bodyEnd]);

    try {
        await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${auth}`,
                'X-Atlassian-Token': 'no-check',
                'Content-Type': `multipart/form-data; boundary=${boundary}`,
            },
            body: fullBody,
        });
    } catch (err) {
        console.error(`Failed to attach file to ${issueKey}:`, err);
    }
}

function toPlainTextDescription(result: TestResult): string {
    let desc = `Test: ${result.title}\n`;
    desc += `Spec File: ${result.specFile}\n`;
    desc += `Duration: ${result.duration}ms\n`;
    desc += `Status: FAILED\n`;
    if (result.error) {
        desc += `\nError:\n${truncate(stripAnsi(result.error))}\n`;
    }
    return desc;
}

function collectLabels(specFile: string): string[] {
    const labels = ['automated-test', 'wdio-mobile'];
    if (specFile.includes('health')) labels.push('health-test');
    else if (specFile.includes('users')) labels.push('users-test');
    else if (specFile.includes('notes')) labels.push('notes-test');
    return labels;
}

const ISSUE_KEYS_FILE = path.resolve('./reports/jira-issue-keys.json');

export function getCreatedIssueKeys(): string[] {
    try {
        if (fs.existsSync(ISSUE_KEYS_FILE)) {
            return JSON.parse(fs.readFileSync(ISSUE_KEYS_FILE, 'utf8'));
        }
    } catch { /* ignore */ }
    return [];
}

function saveIssueKey(key: string): void {
    const keys = getCreatedIssueKeys();
    keys.push(key);
    const dir = path.dirname(ISSUE_KEYS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(ISSUE_KEYS_FILE, JSON.stringify(keys));
}

export function clearCreatedIssueKeys(): void {
    try { if (fs.existsSync(ISSUE_KEYS_FILE)) fs.unlinkSync(ISSUE_KEYS_FILE); } catch { /* ignore */ }
}

export async function attachFileToJiraIssue(
    issueKey: string,
    filePath: string,
    fileName: string
): Promise<void> {
    const config = getJiraConfig();
    if (!config) {
        console.warn('JIRA config not found, skipping file attachment.');
        return;
    }
    await jiraAttachFile(config, issueKey, filePath, fileName);
}

export async function reportFailedTest(
    testTitle: string,
    specFile: string,
    duration: number,
    error?: string
): Promise<string | null> {
    const config = getJiraConfig();
    if (!config) {
        console.warn('JIRA config not found, skipping bug report.');
        return null;
    }

    const result: TestResult = {
        title: testTitle,
        specFile,
        duration,
        error,
        passed: false,
    };

    const summary = `WDIO Mobile failure: ${testTitle}`;
    const description = toPlainTextDescription(result);
    const labels = collectLabels(specFile);

    const issueKey = await jiraCreateIssue(config, summary, description, labels);

    if (issueKey) {
        saveIssueKey(issueKey);

        const summaryFilePath = path.resolve(`tests/fixtures/jira-summary-${Date.now()}.txt`);
        fs.writeFileSync(summaryFilePath, description);
        await jiraAttachFile(config, issueKey, summaryFilePath, 'test-failure-summary.txt');
        try { fs.unlinkSync(summaryFilePath); } catch { /* ignore */ }

        try {
            const screenshotBase64 = await driver.takeScreenshot();
            const screenshotPath = path.resolve(`tests/fixtures/screenshot-${Date.now()}.png`);
            fs.writeFileSync(screenshotPath, Buffer.from(screenshotBase64, 'base64'));
            await jiraAttachFile(config, issueKey, screenshotPath, 'failure-screenshot.png');
            try { fs.unlinkSync(screenshotPath); } catch { /* ignore */ }
        } catch (err) {
            console.warn('Could not attach screenshot:', err);
        }
    }

    return issueKey;
}
