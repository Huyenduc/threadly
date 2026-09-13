type InputColors = {
  background: string;
  border: string;
  disabled: string;
  disabledBackground: string;
  disabledBorder: string;
  error: string;
  primary: string;
  textGray: string;
};

type GetInputColorsParams = {
  colors: InputColors;
  editable: boolean;
  hasError: boolean;
};

export const getInputColors = ({
  colors,
  editable,
  hasError,
}: GetInputColorsParams) => {
  return {
    backgroundColor: editable ? colors.background : colors.disabledBackground,
    borderColor: editable
      ? hasError
        ? colors.error
        : colors.border
      : colors.disabledBorder,
    labelColor: editable
      ? hasError
        ? colors.error
        : colors.textGray
      : colors.disabled,
  };
};
