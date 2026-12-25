// Stands in for the app's store, which the model list reads its limits from. On the web
// page nothing is limited and nothing is installed.
export const state = { limits: { vram: -1, ram: 0, contextType: 'f16' }, installed: {} };
