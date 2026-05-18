import { Platform, ScrollView } from "react-native";
import {
  KeyboardAwareScrollView
} from "react-native-keyboard-controller";

import type { ScrollViewProps } from "react-native";
import type {
  KeyboardAwareScrollViewProps} from "react-native-keyboard-controller";


type Props = KeyboardAwareScrollViewProps & ScrollViewProps;

export function KeyboardAwareScrollViewCompat({
  children,
  keyboardShouldPersistTaps = "handled",
  ...props
}: Props) {
  if (Platform.OS === "web") {
    return (
      <ScrollView keyboardShouldPersistTaps={keyboardShouldPersistTaps} {...props}>
        {children}
      </ScrollView>
    );
  }
  return (
    <KeyboardAwareScrollView keyboardShouldPersistTaps={keyboardShouldPersistTaps} {...props}>
      {children}
    </KeyboardAwareScrollView>
  );
}
