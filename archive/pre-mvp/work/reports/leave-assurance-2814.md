# Leave during a storage failure

G6, H7 and LR365 keep Save and leave available without claiming the ride is saved. The Pause binder now hides only the resumption description on Leave when the banner reports storage trouble. It does so after positioning the prompt, on the bound copy. The roomed layout and fallback both carry that trouble through the sibling lookup. A successful Retry restores the ordinary description.

MEASURED on d28f3c52 with the extended leave-banner.test.ts: eight new assertion failures across four windows before the binder edit, then 24 of 24 cases passed. The failure checks cover the prompt before and after Save and leave and after a refused Retry. The test uses the in-memory door, not a player save. No browser or visual check.
