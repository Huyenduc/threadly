#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface TextInputFilterInterceptor : NSObject

+ (void)setPreventConsecutiveNewlines:(BOOL)enabled
                              forView:(UIView *)view
    NS_SWIFT_NAME(setPreventConsecutiveNewlines(_:for:));

@end

NS_ASSUME_NONNULL_END
