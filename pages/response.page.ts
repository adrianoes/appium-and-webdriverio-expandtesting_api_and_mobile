import { $ } from '@wdio/globals';

class ResponsePage {
    get statusText() {
        return $('id=com.ab.apiclient:id/tvStatus');
    }

    get responseTimeText() {
        return $('id=com.ab.apiclient:id/tvResponseTime');
    }

    get resultText() {
        return $('id=com.ab.apiclient:id/tvResult');
    }

    get resendButton() {
        return $('id=com.ab.apiclient:id/menu_resend');
    }

    get backButton() {
        return $('android=new UiSelector().className("android.widget.ImageButton")');
    }

    get rawTab() {
        return $('android=new UiSelector().text("Raw")');
    }

    async waitForResult(timeout = 20000) {
        try {
            const result = await this.resultText;
            await result.waitForDisplayed({ timeout });
        } catch {
            await this.closeFullScreenAd();
            const result = await this.resultText;
            await result.waitForDisplayed({ timeout: 10000 });
        }
    }

    async getStatusCode(): Promise<string> {
        const el = await this.statusText;
        await el.waitForDisplayed({ timeout: 20000 });
        return (await el.getText()).trim();
    }

    async getResponseBody(): Promise<string> {
        await this.waitForResult();
        const el = await this.resultText;
        return el.getText();
    }

    async getResponseJson(): Promise<Record<string, unknown>> {
        try {
            const rawTab = await this.rawTab;
            await rawTab.waitForDisplayed({ timeout: 5000 });
            await rawTab.click();
        } catch {
            // Raw tab not available — response is already in text form
        }
        await this.waitForResult();
        const el = await this.resultText;
        const text = (await el.getText()).trim();
        try {
            return JSON.parse(text);
        } catch {
            return this.parseXmlText(text);
        }
    }

    async getResponseXmlAsJson(): Promise<Record<string, unknown>> {
        await this.waitForResult();
        const el = await this.resultText;
        const xml = await el.getText();
        return this.parseXmlText(xml);
    }

    private parseXmlText(xml: string): Record<string, unknown> {
        const result: Record<string, unknown> = {};
        const extract = (tag: string): string | undefined => {
            const match = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
            return match ? match[1] : undefined;
        };
        const successVal = extract('success');
        result.success = successVal === 'true';
        const statusVal = extract('status');
        result.status = statusVal ? Number(statusVal) : undefined;
        result.message = extract('message');
        return result;
    }

    async goBack() {
        const btn = await this.backButton;
        await btn.waitForDisplayed({ timeout: 20000 });
        await btn.click();
    }

    async closeFullScreenAd() {
        try {
            const closeBtn = await $('id=com.google.android.gms:id/close_button');
            if (await closeBtn.isDisplayed()) {
                await closeBtn.click();
            }
        } catch {
            // No fullscreen ad present
        }
    }
}

export default new ResponsePage();
