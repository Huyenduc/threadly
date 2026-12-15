import { requireOptionalNativeModule } from "expo-modules-core";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { findNodeHandle, TextInput, type TextInputProps } from "react-native";

type TextInputFilterModule = {
  setPreventConsecutiveNewlines: (reactTag: number, enabled: boolean) => void;
};

export type NativeTextInputProps = TextInputProps & {
  preventConsecutiveNewlines?: boolean;
};

const textInputFilter =
  requireOptionalNativeModule<TextInputFilterModule>("TextInputFilter");

export const NativeTextInput = forwardRef<TextInput, NativeTextInputProps>(
  function NativeTextInput(
    { preventConsecutiveNewlines = false, ...textInputProps },
    forwardedRef,
  ) {
    const inputRef = useRef<TextInput>(null);

    useImperativeHandle(forwardedRef, () => inputRef.current as TextInput, []);

    const updateNativeFilter = useCallback(() => {
      if (!textInputFilter) {
        return;
      }

      const reactTag = findNodeHandle(inputRef.current);

      if (reactTag !== null) {
        textInputFilter.setPreventConsecutiveNewlines(
          reactTag,
          preventConsecutiveNewlines,
        );
      }
    }, [preventConsecutiveNewlines]);

    useEffect(() => {
      const frame = requestAnimationFrame(updateNativeFilter);

      return () => cancelAnimationFrame(frame);
    }, [updateNativeFilter]);

    return <TextInput ref={inputRef} {...textInputProps} />;
  },
);
