Pod::Spec.new do |s|
  s.name           = 'ThreadlyTextInputFilter'
  s.version        = '1.0.0'
  s.summary        = 'Native text input filters for Threadly.'
  s.description    = 'Native text input filters shared by the Threadly React Native application.'
  s.license        = { :type => 'MIT' }
  s.author         = 'Threadly'
  s.homepage       = 'https://github.com/huyenduc0601/threadly'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { :git => 'https://github.com/huyenduc0601/threadly.git' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = '**/*.{h,m,swift}'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
