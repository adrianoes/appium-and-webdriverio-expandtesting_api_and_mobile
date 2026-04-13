# appium-and-webdriverio-expandtesting_api_and_mobile

API and Mobile testing in ApiClient apk using [expandtesting](https://practice.expandtesting.com/notes/api/api-docs/). This project contains basic examples on how to use SuperTest, Appium and WebdriverIO to test API and Mobile tests and how to mix API and Mobile test approachs. Good practices such as hooks, custom commands and tags, among others, are used. All the necessary support documentation to develop this project is placed here. 

# Pre-requirements:

| Requirement                     | Version        | Note                                                            |
| :------------------------------ |:---------------| :-------------------------------------------------------------- |
| Visual Studio Code              | 1.115.0        | -                                                               |
| Node.js                         | 22.16.0        | -                                                               |
| JDK                             | 17             | -                                                               |
| Android Studio                  | 2025.3.1       | -                                                               |
| ApiClient apk                   | 2.4.7          | -                                                               |
| Appium                          | 3.2.0          | -                                                               |
| Appium Doctor                   | 1.16.2         | -                                                               |
| Appium Inspector                | 2026.1.3       | -                                                               |
| uiautomator2 driver             | 7.1.2          | -                                                               |
| Virtual device                  | Pixel 4        | -                                                               |
| Virtual device API              | 29             | -                                                               |
| faker-js/faker                  | 10.4.0         | -                                                               |
| SuperTest                       | 7.2.2          | -                                                               |
| @testing-library/webdriverio    | 3.2.1          | -                                                               |
| wdio-json-html-reporter         | 1.5.14         | -                                                               |
| @wdio/appium-service            | 9.27.0         | -                                                               |
| @wdio/cli                       | 9.27.0         | -                                                               |
| @wdio/local-runner              | 9.27.0         | -                                                               |
| @wdio/mocha-framework           | 9.27.0         | -                                                               |
| @wdio/visual-service            | 9.2.2          | -                                                               |
| wdio-wait-for                   | 3.1.1          | -                                                               |

# Installation:

- See [Visual Studio Code page](https://code.visualstudio.com/) and install the latest VSC stable version. Keep all the prefereced options as they are until you reach the possibility to check the checkboxes below: 
  - :white_check_mark: **Add "Open with code" action to Windows Explorer file context menu**; 
  - :white_check_mark: **Add "Open with code" action to Windows Explorer directory context menu**.
Check then both to add both options in context menu.
- See [Node.js page](https://nodejs.org/en) and install the aforementioned Node.js version. Keep all the preferenced options as they are.
- See [JDK Development Kit 17 downloads](https://www.oracle.com/in/java/technologies/downloads/#jdk17-windows), download the proper version for your OS and install it by keeping the preferenced options. 
- See [Anroid Studio download page](https://developer.android.com/), download the last version and install it by keeping the preferenced options. Open Virtual Device Manager and create an image as simple as possible. 
- Open your terminal in your project directory and execute ```npm i appium``` to install Appium.
- Open your terminal in your project directory and execute ```npm i appium-doctor``` to install Appium Doctor.
- Right click :point_right: **My Computer** and select :point_right: **Properties**. On the :point_right: **Advanced** tab, select :point_right: **Environment Variables**, and then, in System Variables, create a variable named JAVA_HOME to point to where the JDK software is located, for example, C:\Program Files\Java\jdk-17.
- Right click :point_right: **My Computer** and select :point_right: **Properties**. On the :point_right: **Advanced** tab, select :point_right: **Environment Variables**, and then, in System Variables, create a variable named ANDROID_HOME to point to where the sdk software is located, for example, C:\Users\user\AppData\Local\Android\Sdk.
- Right click :point_right: **My Computer** and select :point_right: **Properties**. On the :point_right: **Advanced** tab, select :point_right: **Environment Variables**, and then edit Path system variable with the new %JAVA_HOME%\bin and %ANDROID_HOME%\platform-tools entries.
- Open your terminal in your project directory and execute ```npm init wdio .``` to initiate a project. Configure the project as below instructions:
  - A project named "appium-and-webdriverio-expandtesting_mobile" was detected at "C:\appium-and-webdriverio-expandtesting_mobile", correct? Yes;
  - What type of testing would you like to do? E2E Testing - of Web or Mobile Applications;
  - Where is your automation backend located? On my local machine;
  - Which environment you would like to automate? Mobile - native, hybrid and mobile web apps, on Android or iOS;
  - Which mobile environment you'd like to automate? Android - native, hybrid and mobile web apps, tested on emulators and real devices;
  - Which framework do you want to use? Mocha;
  - Do you want to use Typescript to write tests? Yes;
  - Do you want WebdriverIO to autogenerate some test files? Yes;
  - What should be the location of your spec files? C:\appium-and-webdriverio-expandtesting_mobile\test\specs\**\*.ts;
  - Do you want to use page objects? Yes;
  - Where are your page objects located? C:\appium-and-webdriverio-expandtesting_mobile\test\pageobjects\**\*.ts;
  - Which reporter do you want to use? wdio-json-html-reporter;
  - Do you want to add a plugin to your test setup? Yes (wait-for, Testing Library);
  - Would you like to include Visual Testing to your setup? Yes;
  - Do you want to add a service to your test setup? Appium;
  - Do you want me to run ```npm install```? Yes;
  - Continue with Appium setup using appium-installer? Yes;
    - Select an option: Install Appium Server;
      - Choose your version: Select latest Server version;
    - Select an option: Install Appium Plugin;
      - Select Plugins to install: appium-wait-plugin, appium-gestures-plugin;
        - Source: npm;
  - Select an option: Exit;
- Open your terminal in your project directory and execute ```npx appium-doctor --android``` to run Appium Doctor and check Appium instalation status.
- Open your terminal in your project directory and execute ```npx appium driver install uiautomator2``` to install drivers for automationName and platformName capabilities.
- See [Appium Inspector download page](https://github.com/appium/appium-inspector/releases), download and install it. Configure capabilities as below and save it:
  ```
  {
    "platformName": "Android",
    "appium:platformVersion": "10.0",
    "appium:deviceName": "Pixel_4_API_29",
    "appium:automationName": "UIAutomator2",
    "appium:app": "C:\\appium-and-webdriverio-expandtesting_api_and_mobile\\apps\\apiClient.apk",
    "appium:adbExecTimeout": 120000,
    "appium:autoGrantPermissions": true,
    "appium:appActivity": "com.ab.apiclient.ui.Splash",
    "appium:appWaitActivity": "com.ab.apiclient.ui.Splash,com.ab.apiclient.*,com.ab.apiclient.ui.MainActivity",
    "appium:appWaitDuration": 20000,
    "appium:noReset": true,
    "appium:autoDismissAlerts": true,
    "appium:uiautomator2ServerInstallTimeout": 60000
  }
  ```  
- Open windows prompt as admin and execute ```npm install @faker-js/faker --save-dev``` to install Faker library.
- Execute ```npm install supertest``` to install SuperTest library.
- Open your terminal in your project directory and execute ```npx appium``` to start appium session.
- Execute Virtual Device Manager on Android Studio.
- Open Appium Inspector and start the appium session. 

# Tests:

- Execute ```npm run wdio``` to execute all tests. 
- Execute ```npm run wdio:health``` to execute health check tests.
- Execute ```npm run wdio:users``` to execute user tests.
- Execute ```npm run wdio:notes``` to execute note tests.
- Execute ```npm run wdio:positive``` to execute all positive tests.
- Execute ```npm run wdio:negative``` to execute all negative tests.
- Execute ```npm run wdio:grep -- TC001``` to execute a single test by code.
- Execute ```npm run wdio:grep -- "TC100|TC110"``` to execute multiple specific tests.
- Execute ```npm run wdio:grep -- @users``` to execute all tests with a specific tag.
- Execute ```npm run report``` to generate the HTML report from existing JSON results.

# Support:

- [expandtesting API documentation page](https://practice.expandtesting.com/notes/api/api-docs/)
- [expandtesting API demonstration page](https://www.youtube.com/watch?v=bQYvS6EEBZc)
- [Quickstart Intro](https://appium.io/docs/en/latest/quickstart/)
- [Download ApiClient : REST API Client APK](https://apiclient-rest-api-client.en.softonic.com/android/download)
- [ChatGPT](https://chatgpt.com/)
- [Error occured while starting App. Original error: com.abc.xyz.ui.SplashActivity or com.abc.xyz.dev.com.abc.xyz.ui.SplashActivity never started](https://stackoverflow.com/a/48531998)
- [Unable to install APK. Try to increase the 20000ms adb execution timeout represented by 'adbExecTimeout' capability"](https://github.com/appium/appium/issues/12287#issuecomment-1353643684)
- [Unable to resolve host "<URL here>" No address associated with host name [closed]](https://stackoverflow.com/a/31242237)
- [How to turn off Wifi via ADB?](https://stackoverflow.com/a/10038568)
- [how to handle app generated popups in appium](https://stackoverflow.com/a/54970700)
- [Getting Started](https://webdriver.io/docs/gettingstarted#run-test)
- [Original error: 'POST /elements' cannot be proxied to UiAutomator2 server because the instrumentation process is not running (probably crashed).](https://github.com/appium/appium/issues/15087#issuecomment-1211697568)
- [Expect](https://webdriver.io/docs/api/expect-webdriverio/)
- [SuperTest](https://www.npmjs.com/package/supertest)
- [wdio-json-html-reporter](https://www.npmjs.com/package/wdio-json-html-reporter)

# Tips:

- UI and API tests to send password reset link to user's email and API tests to verify a password reset token and reset a user's password must be tested manually as they rely on e-mail verification. 
- Disable wifi when the apk presents connections problems.

