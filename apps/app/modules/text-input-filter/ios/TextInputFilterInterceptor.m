#import "TextInputFilterInterceptor.h"

#import <objc/runtime.h>

static void *TextInputFilterEnabledKey = &TextInputFilterEnabledKey;
static void *TextInputFilterHookedClassKey = &TextInputFilterHookedClassKey;
static const NSUInteger TextInputFilterMaxConsecutiveNewlines = 2;

static SEL TextInputFilterSelector(void)
{
  return NSSelectorFromString(@"textInputShouldChangeText:inRange:");
}

static SEL TextInputFilterOriginalSelector(void)
{
  return NSSelectorFromString(@"threadly_textInputShouldChangeText:inRange:");
}

static UITextView *FindTextView(UIView *view)
{
  if ([view isKindOfClass:UITextView.class]) {
    return (UITextView *)view;
  }

  for (UIView *subview in view.subviews) {
    UITextView *textView = FindTextView(subview);
    if (textView != nil) {
      return textView;
    }
  }

  return nil;
}

static NSString *FilterConsecutiveNewlines(
    NSString *insertedText,
    NSString *currentText,
    NSRange range)
{
  if ([insertedText rangeOfString:@"\n"].location == NSNotFound) {
    return insertedText;
  }

  if (range.location > currentText.length || NSMaxRange(range) > currentText.length) {
    return insertedText;
  }

  NSMutableString *filteredText = [NSMutableString stringWithCapacity:insertedText.length];
  NSUInteger precedingNewlines = 0;
  NSUInteger precedingIndex = range.location;

  while (
      precedingIndex > 0 &&
      [currentText characterAtIndex:precedingIndex - 1] == '\n') {
    precedingNewlines++;
    precedingIndex--;
  }

  NSUInteger consecutiveNewlines = precedingNewlines;

  for (NSUInteger index = 0; index < insertedText.length; index++) {
    unichar character = [insertedText characterAtIndex:index];

    if (character == '\n') {
      if (consecutiveNewlines >= TextInputFilterMaxConsecutiveNewlines) {
        continue;
      }

      consecutiveNewlines++;
    } else {
      consecutiveNewlines = 0;
    }

    [filteredText appendFormat:@"%C", character];
  }

  NSUInteger followingNewlines = 0;
  NSUInteger followingIndex = NSMaxRange(range);

  while (
      followingIndex < currentText.length &&
      [currentText characterAtIndex:followingIndex] == '\n') {
    followingNewlines++;
    followingIndex++;
  }

  NSUInteger trailingInsertedNewlines = 0;
  NSUInteger trailingIndex = filteredText.length;

  while (
      trailingIndex > 0 &&
      [filteredText characterAtIndex:trailingIndex - 1] == '\n') {
    trailingInsertedNewlines++;
    trailingIndex--;
  }

  NSUInteger newlinesBeforeTrailingRun =
      trailingInsertedNewlines == filteredText.length ? precedingNewlines : 0;
  NSUInteger resultingNewlines =
      newlinesBeforeTrailingRun + trailingInsertedNewlines + followingNewlines;
  NSUInteger excessNewlines = resultingNewlines > TextInputFilterMaxConsecutiveNewlines
      ? resultingNewlines - TextInputFilterMaxConsecutiveNewlines
      : 0;
  NSUInteger newlinesToRemove = MIN(excessNewlines, trailingInsertedNewlines);

  for (NSUInteger index = 0; index < newlinesToRemove; index++) {
    [filteredText deleteCharactersInRange:NSMakeRange(filteredText.length - 1, 1)];
  }

  return filteredText;
}

typedef NSString *_Nullable (*TextInputShouldChangeImplementation)(
    id,
    SEL,
    NSString *,
    NSRange);

static NSString *_Nullable FilteredTextInputShouldChangeText(
    id receiver,
    __unused SEL selector,
    NSString *text,
    NSRange range)
{
  SEL originalSelector = TextInputFilterOriginalSelector();
  TextInputShouldChangeImplementation originalImplementation =
      (TextInputShouldChangeImplementation)[receiver methodForSelector:originalSelector];
  NSString *replacementText =
      originalImplementation(receiver, TextInputFilterSelector(), text, range);

  if (
      replacementText == nil ||
      ![objc_getAssociatedObject(receiver, TextInputFilterEnabledKey) boolValue]) {
    return replacementText;
  }

  UITextView *textView = FindTextView((UIView *)receiver);
  if (textView == nil) {
    return replacementText;
  }

  NSString *filteredText = FilterConsecutiveNewlines(
      replacementText,
      textView.text ?: @"",
      range);

  if ([filteredText isEqualToString:replacementText]) {
    return replacementText;
  }

  return filteredText.length == 0 ? nil : filteredText;
}

static void InstallFilterHookIfNeeded(UIView *view)
{
  Class viewClass = object_getClass(view);

  @synchronized (viewClass) {
    if ([objc_getAssociatedObject(viewClass, TextInputFilterHookedClassKey) boolValue]) {
      return;
    }

    SEL selector = TextInputFilterSelector();
    Method method = class_getInstanceMethod(viewClass, selector);
    if (method == NULL) {
      return;
    }

    const char *typeEncoding = method_getTypeEncoding(method);
    IMP originalImplementation = method_getImplementation(method);

    class_addMethod(
        viewClass,
        TextInputFilterOriginalSelector(),
        originalImplementation,
        typeEncoding);
    class_replaceMethod(
        viewClass,
        selector,
        (IMP)FilteredTextInputShouldChangeText,
        typeEncoding);

    objc_setAssociatedObject(
        viewClass,
        TextInputFilterHookedClassKey,
        @YES,
        OBJC_ASSOCIATION_RETAIN_NONATOMIC);
  }
}

@implementation TextInputFilterInterceptor

+ (void)setPreventConsecutiveNewlines:(BOOL)enabled forView:(UIView *)view
{
  if (![view respondsToSelector:TextInputFilterSelector()]) {
    return;
  }

  objc_setAssociatedObject(
      view,
      TextInputFilterEnabledKey,
      @(enabled),
      OBJC_ASSOCIATION_RETAIN_NONATOMIC);

  InstallFilterHookIfNeeded(view);
}

@end
