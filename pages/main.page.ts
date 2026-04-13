import { $ } from '@wdio/globals';

class MainPage {
    get hamburgerButton() {
        return $('android=new UiSelector().className("android.widget.ImageButton")');
    }

    get httpMethodSpinner() {
        return $('id=com.ab.apiclient:id/spHttpMethod');
    }

    get urlInput() {
        return $('id=com.ab.apiclient:id/etUrl');
    }

    get sendButton() {
        return $('id=com.ab.apiclient:id/btnSend');
    }

    get jsonDataInput() {
        return $('id=com.ab.apiclient:id/etJSONData');
    }

    get addHeaderIcon() {
        return $('android=new UiSelector().className("android.widget.ImageView").instance(0)');
    }

    get headerKeyDropdown() {
        return $('id=com.ab.apiclient:id/iconDown');
    }

    get headerValueDropdown() {
        return $('id=com.ab.apiclient:id/iconDownVal');
    }

    get headerKeyInput() {
        return $('android=new UiSelector().text("Key")');
    }

    get headerValueInput() {
        return $('android=new UiSelector().text("Value")');
    }

    get secondHeaderKeyDropdown() {
        return $('android=new UiSelector().resourceId("com.ab.apiclient:id/iconDown").instance(1)');
    }

    get secondHeaderValueDropdown() {
        return $('android=new UiSelector().resourceId("com.ab.apiclient:id/iconDownVal").instance(1)');
    }

    async waitForDisplayed(timeout = 180000) {
        await this.urlInput.waitForDisplayed({ timeout });
    }

    async selectHttpMethod(method: string) {
        const spinner = await this.httpMethodSpinner;
        await spinner.waitForDisplayed({ timeout: 20000 });
        await spinner.click();
        const option = await $(`android=new UiSelector().text("${method}")`);
        await option.waitForDisplayed({ timeout: 10000 });
        await option.click();
    }

    async setUrl(url: string) {
        const input = await this.urlInput;
        await input.waitForDisplayed({ timeout: 20000 });
        await input.clearValue();
        await input.setValue(url);
    }

    async setJsonBody(body: string) {
        const input = await this.jsonDataInput;
        await input.waitForDisplayed({ timeout: 20000 });
        await input.clearValue();
        await input.setValue(body);
    }

    async clickSend() {
        const btn = await this.sendButton;
        await btn.waitForDisplayed({ timeout: 20000 });
        await btn.click();
    }

    async addAcceptHeader() {
        const addIcon = await this.addHeaderIcon;
        await addIcon.waitForDisplayed({ timeout: 20000 });
        await addIcon.click();

        const keyDropdown = await this.headerKeyDropdown;
        await keyDropdown.waitForDisplayed({ timeout: 20000 });
        await keyDropdown.click();

        const acceptOption = await $('android=new UiSelector().text("Accept")');
        await acceptOption.waitForDisplayed({ timeout: 10000 });
        await acceptOption.click();

        const valDropdown = await this.headerValueDropdown;
        await valDropdown.waitForDisplayed({ timeout: 20000 });
        await valDropdown.click();

        const xmlOption = await $('android=new UiSelector().text("application/xml")');
        await xmlOption.waitForDisplayed({ timeout: 10000 });
        await xmlOption.click();
    }

    async addContentTypeHeader() {
        const addIcon = await this.addHeaderIcon;
        await addIcon.waitForDisplayed({ timeout: 20000 });
        await addIcon.click();

        const keyDropdown = await this.secondHeaderKeyDropdown;
        await keyDropdown.waitForDisplayed({ timeout: 20000 });
        await keyDropdown.click();

        const contentTypeOption = await $('android=new UiSelector().text("Content-Type")');
        await contentTypeOption.waitForDisplayed({ timeout: 10000 });
        await contentTypeOption.click();

        const valDropdown = await this.secondHeaderValueDropdown;
        await valDropdown.waitForDisplayed({ timeout: 20000 });
        await valDropdown.click();

        const jsonOption = await $('android=new UiSelector().text("application/json")');
        await jsonOption.waitForDisplayed({ timeout: 10000 });
        await jsonOption.click();
    }

    async addTokenHeader(token: string) {
        const addIcon = await this.addHeaderIcon;
        await addIcon.waitForDisplayed({ timeout: 20000 });
        await addIcon.click();

        const keyInput = await this.headerKeyInput;
        await keyInput.waitForDisplayed({ timeout: 20000 });
        await keyInput.setValue('x-auth-token');

        const valueInput = await this.headerValueInput;
        await valueInput.waitForDisplayed({ timeout: 20000 });
        await valueInput.setValue(token);
    }

    async addInvalidTokenHeader(token: string) {
        const addIcon = await this.addHeaderIcon;
        await addIcon.waitForDisplayed({ timeout: 20000 });
        await addIcon.click();

        const keyInput = await this.headerKeyInput;
        await keyInput.waitForDisplayed({ timeout: 20000 });
        await keyInput.setValue('x-auth-token');

        const valueInput = await this.headerValueInput;
        await valueInput.waitForDisplayed({ timeout: 20000 });
        await valueInput.setValue('@' + token);
    }

    async openDrawer() {
        const btn = await this.hamburgerButton;
        await btn.waitForDisplayed({ timeout: 20000 });
        await btn.click();
    }
}

export default new MainPage();
