/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 */

const light = {
  primary: "#000000",
  onPrimary: "#FFFFFF",
  text: "#11181C",
  textGray: "#687076",
  background: "#fff",
  icon: "#11181C",
  border: "#d9d9d9",
  surface: "#f2f2f2",
  checkboxIcon: "#FFFFFF",
  checkboxDisabledIcon: "#F5F5F5",
  disabled: "#767D82",
  disabledBackground: "#F5F5F5",
  disabledBorder: "#DADCE0",
  error: "#ef4444",
  destructive: "#ef4444",
  link: "#017BFE",
};

const dark: Record<keyof typeof light, string> = {
  primary: "#f3f5f7",
  onPrimary: "#101010",
  text: "#ECEDEE",
  textGray: "#9BA1A6",
  background: "#101010",
  icon: "#FFFFFF",
  border: "#323333",
  surface: "#282828",
  checkboxIcon: "#000000",
  checkboxDisabledIcon: "#D0D3D6",
  disabled: "#c3c7ce",
  disabledBackground: "#1C1C1E",
  disabledBorder: "#3C3C43",
  error: "#CF6679",
  destructive: "#FF453A",
  link: "#017BFE",
};

export const Colors = {
  light,
  dark,
};
