# LOOKUP 6: screenshot orientation on the two baselines, and Apple's rule

Read Tuesday, December 1, 2026, between 1:06 PM and 1:10 PM Mountain Time. All pages opened fresh today. United States store.

Words used here: upright means taller than wide. Sideways means wider than tall. Apple's pages say "portrait" and "landscape" for the same two things.

## Answers first

| Game | iPhone screenshots | iPad screenshots | Mixed inside one set |
|--|--|--|--|
| Survivor.io | 5 upright, 0 sideways | 5 upright, 0 sideways | No |
| Vampire Survivors | 5 upright, 0 sideways | 0 upright, 5 sideways | No |

- Neither baseline mixes upright and sideways inside one device set. MEASURED.
- Vampire Survivors uses a different orientation for each device: upright on iPhone, sideways on iPad. MEASURED.
- Survivor.io is upright on both. MEASURED.
- Apple's rule on mixing inside one set: UNKNOWN. No Apple page read today says a set must share one orientation. No Apple page read today says in words that a set may mix. Details in the last section.

## Ugly parts

- The store shows more than one screenshot set for each game. Apple's lookup data returns the older 5.5 inch iPhone set. The store web page shows the 6.5 inch iPhone set. I measured both. They agree on orientation and count.
- I could only measure what the store's web page and Apple's lookup data return. I did not see the store as it draws on a real iPhone or iPad. This task has no browser.
- The mixing rule stays UNKNOWN on Apple's own pages. The only text about mixing is user posts on Apple's forum from 2016 to 2022, not Apple's words.

## Survivor.io

The store's own name for it is "Survivor!.io". Seller HABBY PTE. LTD. Version 5.4.1.

| Source | Device | Count | Size of each picture | Orientation | Label |
|--|--|--|--|--|--|
| [Apple lookup data for Survivor!.io](https://itunes.apple.com/lookup?id=1528941310&country=us), list "screenshotUrls" | iPhone | 5 | 1242 x 2208 | all 5 upright | MEASURED |
| Same lookup data, list "ipadScreenshotUrls" | iPad | 5 | 2048 x 2732 | all 5 upright | MEASURED |
| [Survivor!.io App, App Store](https://apps.apple.com/us/app/survivor-io/id1528941310), shelf "iPhone App Previews and Screenshots" | iPhone | 5 screenshots, plus 1 video | 1242 x 2688 | all 5 upright. Video poster 886 x 1920, upright | MEASURED |
| [Survivor!.io App, App Store, iPad view](https://apps.apple.com/us/app/survivor-io/id1528941310?platform=ipad), shelf "iPad App Previews and Screenshots" | iPad | 5 screenshots, plus 1 video | 2048 x 2732 | all 5 upright. Video poster 1200 x 1600, upright | MEASURED |

- What the pictures show: the game played upright, with a caption band at the bottom. The iPad pictures are the same five scenes, cropped wider. MEASURED by looking at the contact sheets raw3/sheet_sio_iphone.jpg and raw3/sheet_sio_ipad.jpg.
- Two file names carry their own size: "1242x2208_en.jpg" and "ipad_2048x2732_en.jpg". STATED by the lookup data.

## Vampire Survivors

Seller Poncle Limited. Version 1.16.111.

| Source | Device | Count | Size of each picture | Orientation | Label |
|--|--|--|--|--|--|
| [Apple lookup data for Vampire Survivors](https://itunes.apple.com/lookup?id=6444525702&country=us), list "screenshotUrls" | iPhone | 5 | 1242 x 2208 | all 5 upright | MEASURED |
| Same lookup data, list "ipadScreenshotUrls" | iPad | 5 | 2732 x 2048 | all 5 sideways | MEASURED |
| [Vampire Survivors App, App Store](https://apps.apple.com/us/app/vampire-survivors/id6444525702), shelf "iPhone App Previews and Screenshots" | iPhone | 5 screenshots, no video | 1284 x 2778 | all 5 upright | MEASURED |
| [Vampire Survivors App, App Store, iPad view](https://apps.apple.com/us/app/vampire-survivors/id6444525702?platform=ipad), shelf "iPad App Previews and Screenshots" | iPad | 5 screenshots, no video | 2732 x 2048 | all 5 sideways | MEASURED |

- What the pictures show: on iPhone the game is played upright. On iPad the game is played sideways. The five captions are the same on both devices. MEASURED by looking at raw3/sheet_vs_iphone.jpg and raw3/sheet_vs_ipad.jpg.
- The file names say which set each belongs to: "AppStore_5.5_-_FULL_GAME.png" for iPhone and "AppStore_12.9_-_FULL_GAME.png" for iPad. STATED by the lookup data.

## How I measured

- I read each list from Apple's lookup data with curl. The address of each picture ends in a small display size, for example "392x696bb.png". That is a thumbnail size, not the real size.
- So I downloaded every picture with a large limit (3000 x 3000) and read its real width and height with a script. The server keeps the picture's own shape. 20 pictures from the lookup data and 22 from the store pages.
- I opened the store pages fresh and read the screenshot shelf in the page code. The store page marks each iPhone item "iphone-6-5 portrait". I then measured those pictures the same way.
- I looked at a contact sheet of each set to check that the content matches the shape. It does.
- Copies are in raw3/ in my folder: the lookup data, the store pages, the contact sheets, and store_page_measure.json.

## Does Apple say a device set must share one orientation

UNKNOWN. I looked for the words orientation, portrait, landscape, mix, consistent and same in each page below. None states a rule either way.

What Apple does say:

- Both orientations are accepted for every iPhone and iPad size. The count is per device size, not per orientation: "You must include at least one screenshot and can upload up to 10 screenshots per device size". STATED, [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications). The same page lists each size twice, marked "(portrait)" and "(landscape)".
- "You have the flexibility to display screenshots in portrait, or landscape orientation, and can include up to 10 of them on your product page." STATED, [Get started with app discovery and marketing, Tech Talks](https://developer.apple.com/videos/play/tech-talks/110358/). This says either is fine. It does not say both at once.
- Orientation changes what search shows: "Depending on the orientation of your screenshots, the first one to three images will appear in search results when no app preview is available". STATED, [Creating Your Product Page](https://developer.apple.com/app-store/product-page/).
- "Depending on orientation, up to three screenshots can appear in search results." STATED, [App Store Asset Best Practices and Resources](https://developer.apple.com/app-store/asset-best-practices/).
- A video that does not match the screenshots is moved: "If you upload an app preview in an aspect ratio that differs from your screenshots, it appears in the “A Closer Look” section on your product page." STATED, [App preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-preview-specifications). This is the only stated cost of a mismatch that I found, and it is about the video, not about screenshots among themselves.
- Review counts pictures per device and does not mention orientation: "App Review takes the set of screenshots submitted for each supported device into account, and will approve only those submissions where more than half of screenshots show the app in use." STATED, [2.3.3, Show your app in use with screenshots](https://developer.apple.com/help/app-review/guideline-reference/2-3-3-screenshots).
- The number may differ by device: "The number can differ by device, and one screenshot for a device is sufficient as long as it shows your app in use." STATED, same 2.3.3 page.

Pages read that say nothing on the point: [Manage your App Store assets](https://developer.apple.com/help/app-store-connect/manage-app-information/upload-app-previews-and-screenshots), [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [App Store search](https://developer.apple.com/app-store/search/), [Creative assets specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications), [ScreenshotDisplayType](https://developer.apple.com/documentation/appstoreconnectapi/screenshotdisplaytype). The display type list has one value for each device size and none for orientation. STATED.

Another kind of source, not Apple's words: user posts on Apple's Developer Forums.

- A user wrote in September 2016: "iPad apps that use both landscape and portrait screenshots mixed in the app store, now show the landscape ones as portrait in the pop up of the listing, so they look rotated." A user added in November 2022: "the mobile version of AppStore shows the landscape ones as a portrait." STATED by users, not by Apple, [iPad landscape screenshots are displayed as portrait, when mixing portrait and landscape](https://developer.apple.com/forums/thread/62814). No Apple reply in the thread. Whether this still happens today is UNKNOWN.
- This suggests mixed sets were accepted at upload at that time, and looked wrong in one view. It is old and unconfirmed.

## What it means for Dusk Knight

- Both baselines keep one orientation inside each device set. Following them means: do not mix inside a set.
- A different orientation for iPhone and for iPad is done by one baseline today (Vampire Survivors). Apple's pages do not forbid it.
- PROPOSAL: one orientation per device set, matching how the game is held on that device. Competitors do this. Apple states no rule against mixing, but states that orientation decides how many pictures show in search, and users report that mixed sets were drawn rotated. Reason: no gain from mixing, and a known risk.
