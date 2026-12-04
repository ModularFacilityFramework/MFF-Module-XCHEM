// Core's user help (core >= 0.1.303): a "?" that opens a help page, and a
// hover tip for a field or column. The texts are in docs/help/xchem/. An older
// core has neither, so no icon is drawn and a tip shows only its children.
const NoIcon = () => null;
const PlainTip = ({ children }) => children || null;

export function helpUi(coreApi) {
  const ui = coreApi.ui || {};
  return { HelpIcon: ui.HelpIcon || NoIcon, HelpTip: ui.HelpTip || PlainTip };
}
