import {
  Children,
  Fragment,
  isValidElement,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
} from "react";
import {
  type DimensionValue,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Defs,
  Rect,
  Stop,
  LinearGradient as SvgLinearGradient,
} from "react-native-svg";
import { useTheme } from "@/hooks/useTheme";

export type SkeletonProps = Omit<ViewProps, "children"> & {
  children?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  isLoading?: boolean;
  layout?: readonly SkeletonLayout[];
  width?: DimensionValue;
  height?: DimensionValue;
  size?: number;
  borderRadius?: number;
  duration?: number;
  boneColor?: string;
  highlightColor?: string;
};

export type SkeletonLayout = ViewStyle & {
  key?: string | number;
};

type SkeletonChildProps = {
  children?: ReactNode;
  style?: unknown;
};

type SkeletonChildStyle = ViewStyle & {
  fontSize?: TextStyle["fontSize"];
  lineHeight?: TextStyle["lineHeight"];
};

type SkeletonBoneDefinition = {
  key: string;
  style?: ViewStyle;
};

type SkeletonBoneProps = Omit<ViewProps, "children"> & {
  animationEnabled: boolean;
  boneColor: string;
  highlightColor: string;
  progress: SharedValue<number>;
};

const getBoneDefinitions = (
  children: ReactNode,
  keyPrefix = "",
): SkeletonBoneDefinition[] => {
  const definitions: SkeletonBoneDefinition[] = [];

  Children.forEach(children, (child, index) => {
    // Strings, numbers, booleans, and null do not have props or styles to copy.
    if (!isValidElement<SkeletonChildProps>(child)) {
      return;
    }

    const childKey =
      child.key === null ? `index:${index}` : `key:${String(child.key)}`;
    const key = `${keyPrefix}${childKey}`;

    // A Fragment has no visual box, so create bones from its children instead.
    if (child.type === Fragment) {
      definitions.push(...getBoneDefinitions(child.props.children, `${key}/`));
      return;
    }

    // A function style needs component state, so it cannot be resolved here.
    const childStyle =
      typeof child.props.style === "function"
        ? undefined
        : (child.props.style as StyleProp<SkeletonChildStyle>);

    // Resolve StyleSheet IDs and style arrays into one last-value-wins object.
    const flattenedStyle = StyleSheet.flatten(childStyle);

    // lineHeight represents the line box better; fontSize is the fallback.
    const textHeight =
      typeof flattenedStyle?.lineHeight === "number"
        ? flattenedStyle.lineHeight
        : flattenedStyle?.fontSize;

    // Infer height only for a direct React Native Text without explicit height.
    const boneStyle =
      child.type === Text &&
      flattenedStyle?.height == null &&
      typeof textHeight === "number"
        ? { ...flattenedStyle, height: textHeight }
        : flattenedStyle;

    // SkeletonBone will render this definition with the shared shimmer value.
    definitions.push({
      key,
      style: boneStyle,
    });
  });

  return definitions;
};

const getLayoutDefinitions = (
  layout: readonly SkeletonLayout[],
): SkeletonBoneDefinition[] =>
  layout.map(({ key, ...style }, index) => ({
    key: key === undefined ? `layout:index:${index}` : `layout:key:${key}`,
    style,
  }));

const SkeletonBone = ({
  animationEnabled,
  boneColor,
  highlightColor,
  progress,
  style,
  onLayout,
  ...viewProps
}: SkeletonBoneProps) => {
  const resolvedStyle = StyleSheet.flatten(style);
  const configuredWidth =
    typeof resolvedStyle?.width === "number" ? resolvedStyle.width : 0;
  const measuredWidth = useSharedValue(configuredWidth);
  const gradientId = `skeleton-gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    if (configuredWidth > 0) {
      measuredWidth.value = configuredWidth;
    }
  }, [configuredWidth, measuredWidth]);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      measuredWidth.value = event.nativeEvent.layout.width;
      onLayout?.(event);
    },
    [measuredWidth, onLayout],
  );

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: measuredWidth.value > 0 ? 1 : 0,
    transform: [
      {
        translateX: interpolate(
          progress.value,
          [0, 1],
          [-measuredWidth.value, measuredWidth.value],
        ),
      },
    ],
  }));

  return (
    <View
      {...viewProps}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={handleLayout}
      style={[{ backgroundColor: boneColor }, resolvedStyle, styles.bone]}
    >
      {animationEnabled ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.shimmer, shimmerStyle]}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <SvgLinearGradient
                id={gradientId}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <Stop offset="0%" stopColor={boneColor} />
                <Stop offset="50%" stopColor={highlightColor} />
                <Stop offset="100%" stopColor={boneColor} />
              </SvgLinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
};

export const Skeleton = ({
  children,
  containerStyle,
  isLoading = true,
  layout = [],
  width = "100%",
  height = 18,
  size,
  borderRadius,
  duration = 1_200,
  boneColor,
  highlightColor,
  style,
  onLayout,
  ...viewProps
}: SkeletonProps) => {
  const { colors, isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const resolvedBoneColor = boneColor ?? colors.surface;
  const resolvedHighlightColor =
    highlightColor ?? (isDark ? colors.border : colors.background);
  const animationEnabled = !reduceMotion && duration > 0;
  const boneDefinitions =
    layout.length > 0
      ? getLayoutDefinitions(layout)
      : getBoneDefinitions(children);
  const isContainer = boneDefinitions.length > 0;

  useEffect(() => {
    cancelAnimation(progress);
    progress.value = 0;

    if (!isLoading || !animationEnabled) {
      return;
    }

    progress.value = withRepeat(
      withTiming(1, {
        duration,
        easing: Easing.bezier(0.5, 0, 0.25, 1),
      }),
      -1,
      false,
    );

    return () => cancelAnimation(progress);
  }, [animationEnabled, duration, isLoading, progress]);

  const resolvedWidth = size ?? width;
  const resolvedHeight = size ?? height;
  const resolvedRadius = borderRadius ?? (size !== undefined ? size / 2 : 8);
  const baseBoneStyle: ViewStyle = {
    width: resolvedWidth,
    height: resolvedHeight,
    borderRadius: resolvedRadius,
  };

  if (!isLoading) {
    return (
      <View {...viewProps} onLayout={onLayout} style={containerStyle}>
        {children}
      </View>
    );
  }

  if (isContainer) {
    return (
      <View
        {...viewProps}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onLayout={onLayout}
        style={containerStyle}
      >
        {boneDefinitions.map((bone) => (
          <SkeletonBone
            key={bone.key}
            animationEnabled={animationEnabled}
            boneColor={resolvedBoneColor}
            highlightColor={resolvedHighlightColor}
            progress={progress}
            style={[baseBoneStyle, style, bone.style]}
          />
        ))}
      </View>
    );
  }

  return (
    <SkeletonBone
      {...viewProps}
      animationEnabled={animationEnabled}
      boneColor={resolvedBoneColor}
      highlightColor={resolvedHighlightColor}
      onLayout={onLayout}
      progress={progress}
      style={[baseBoneStyle, style]}
    />
  );
};

const styles = StyleSheet.create({
  bone: {
    overflow: "hidden",
  },
  shimmer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
