import { $ } from '@wdio/globals';

class SettingsPage {
    get connectionTimeoutInput() {
        return $('id=com.ab.apiclient:id/etTimeoutConnection');
    }

    get readTimeoutInput() {
        return $('id=com.ab.apiclient:id/etTimeoutREAD');
    }

    get writeTimeoutInput() {
        return $('id=com.ab.apiclient:id/etTimeoutWRITE');
    }

    get cacheResponseSwitch() {
        return $('id=com.ab.apiclient:id/chkCache');
    }

    get disableSslSwitch() {
        return $('id=com.ab.apiclient:id/chkDisableSSL');
    }

    get autoRedirectSwitch() {
        return $('id=com.ab.apiclient:id/chkAutoRedirect');
    }

    get backButton() {
        return $('android=new UiSelector().className("android.widget.ImageButton")');
    }

    async waitForDisplayed(timeout = 20000) {
        await this.connectionTimeoutInput.waitForDisplayed({ timeout });
    }

    async setTimeouts(connection = '120', read = '120', write = '120') {
        const connInput = await this.connectionTimeoutInput;
        await connInput.waitForDisplayed({ timeout: 20000 });
        await connInput.clearValue();
        await connInput.setValue(connection);

        const readInput = await this.readTimeoutInput;
        await readInput.waitForDisplayed({ timeout: 20000 });
        await readInput.clearValue();
        await readInput.setValue(read);

        const writeInput = await this.writeTimeoutInput;
        await writeInput.waitForDisplayed({ timeout: 20000 });
        await writeInput.clearValue();
        await writeInput.setValue(write);
    }

    async goBack() {
        const btn = await this.backButton;
        await btn.waitForDisplayed({ timeout: 20000 });
        await btn.click();
    }
}

export default new SettingsPage();
