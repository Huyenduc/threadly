import ExpoModulesCore
import UIKit

public final class TextInputFilterModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TextInputFilter")

    AsyncFunction("setPreventConsecutiveNewlines") { (reactTag: Int, enabled: Bool) in
      guard
        let appContext,
        let view = appContext.findView(withTag: reactTag, ofType: UIView.self)
      else {
        return
      }

      TextInputFilterInterceptor.setPreventConsecutiveNewlines(enabled, for: view)
    }
    .runOnQueue(.main)
  }
}
