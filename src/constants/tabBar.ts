export const TAB_BAR_HEIGHT = 64;
export const TAB_BAR_INDICATOR_WIDTH = 32;
export const TAB_BAR_ICON_LABEL_GAP = 6;

export function getTabBarLayout(bottomInset: number) {
  return {
    height: TAB_BAR_HEIGHT + bottomInset,
    paddingBottom: bottomInset,
  };
}
