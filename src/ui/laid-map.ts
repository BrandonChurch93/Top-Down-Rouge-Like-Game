// THE TABLE OF THE FILES THE SCRIPTS LAY (src/ui/laid/<screen>/, by src/ui/lay-hand.mjs and its kin), asked for
// when a layout is first asked of the page's door (src/ui/layouts.ts `fileOf`): a file here takes the place of
// the carried file of the same name. It is a module of its own so that the table lies in no script of the
// page's first lines (the lead's order sa105, Dec 11, 2026: "THE MAP MAY NO LONGER GROW BY THE FILE").
export default import.meta.glob('./laid/*/*.json', { import: 'default' });
