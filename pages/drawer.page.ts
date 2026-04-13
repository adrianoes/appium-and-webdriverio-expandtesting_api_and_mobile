import { $ } from '@wdio/globals';

class DrawerPage {
    get newRequestItem() {
        return $('android=new UiSelector().text("New Request")');
    }

    get settingsItem() {
        return $('android=new UiSelector().text("Settings")');
    }

    get collectionsItem() {
        return $('android=new UiSelector().text("Collections")');
    }

    get jsonToolItem() {
        return $('android=new UiSelector().text("JSON Tool")');
    }

    get encryptDecryptItem() {
        return $('android=new UiSelector().text("Encrypt/Decrypt")');
    }

    get aboutItem() {
        return $('android=new UiSelector().text("About")');
    }

    async navigateToSettings() {
        const item = await this.settingsItem;
        await item.waitForDisplayed({ timeout: 20000 });
        await item.click();
    }

    async navigateToNewRequest() {
        const item = await this.newRequestItem;
        await item.waitForDisplayed({ timeout: 20000 });
        await item.click();
    }
}

export default new DrawerPage();
