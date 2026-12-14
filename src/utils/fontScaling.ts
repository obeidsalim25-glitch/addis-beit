import { Text, TextInput } from 'react-native';

const maxFontSizeMultiplier = 1.2;

const getDefaultProps = (component: object) =>
  Object.getOwnPropertyDescriptor(component, 'defaultProps')?.value ?? {};

Object.assign(Text, {
  defaultProps: {
    ...getDefaultProps(Text),
    maxFontSizeMultiplier,
  },
});
Object.assign(TextInput, {
  defaultProps: { ...getDefaultProps(TextInput), maxFontSizeMultiplier },
});
