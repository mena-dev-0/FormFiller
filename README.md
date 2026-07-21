# FormFiller

A Chromium based browser extension that automatically detects and fills application forms with your saved profile. Supports English & Arabic field detection. Compatible with Google Forms and Microsoft Forms.

## Video Demonstration

![Demo](demo.gif)

## Features

- Auto-Detect Fields 
- One-Click Fill 
- detects fields in both English and Arabic 
- add any extra fields your profile needs 
- Quick Copy 
- Import / Export  as JSON 
- Yellow highlight on fields that weren't matched 

## Installation

1. **Download** or clone this repository
   ```
   git clone https://github.com/mena-dev-0/FormFiller.git
   ```
2. Open **Brave** and go to `brave://extensions`. For **Chrome**, use `chrome://extensions`. For **Firefox**, go to `about:debugging#/runtime/this-firefox`
3. Enable **Developer mode** (toggle in top-right corner) — not required for Firefox
4. Click **Load unpacked** (on Firefox: **Load Temporary Add-on…**)
5. Select the project folder (`FormFiller/`) — on Firefox, select `manifest.json` inside it
6. The extension icon will appear in your toolbar


## How to Use

1. Click the **FormFiller** icon in the toolbar
2. Go to the **Profile** tab and enter your information
3. Click **Save Profile**
4. Navigate to any application form
5. Open FormFiller and click **Fill Form**

## Supported Profile Fields

`firstName`, `lastName`, `fullName`, `email`, `phone`, `address`, `city`, `country`, `university`, `faculty`, `gpa`, `graduationYear`, `linkedin`, `github`, `portfolio`, `cv`, `gender`, `dateOfBirth`, `nationality`, `idNumber`, `arabicName`, `major` — plus unlimited custom fields.

## Adding Custom Fields

In the Profile tab, click **+ Add Custom Field**, enter a field name and value, then click **Save Profile**. The extension will automatically detect matching fields on forms.