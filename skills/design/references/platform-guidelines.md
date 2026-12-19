# Platform design guidelines

## Cross-platform numeric summary

Follow the host platform's native units, type floors, control target sizes, and adaptive breakpoints rather than porting web pixel values straight to mobile or desktop apps.

| Platform | Unit | Default body | Minimum text | Default control target | Minimum control target | Primary layout guide |
| --- | --- | --- | --- | --- | --- | --- |
| Web (WCAG 2.2 / Fluent 2) | CSS `px` / `rem` | 14–16 px (`14/20` Fluent 2) | 12 px (10 px caption floor) | 44x44 px touch (AAA) | 24x24 px pointer (AA) | 4 / 8 px ramp, 12 or 16 columns, 320 px reflow |
| iOS & iPadOS (HIG) | `pt` | 17 pt (`17/22`) | 11 pt | 44x44 pt | 28x28 pt | Compact / Regular horizontal and vertical size classes, safe areas |
| macOS (HIG) | `pt` | 13 pt (`13/16`) | 10 pt | 28x28 pt | 20x20 pt | Resizable windows, top camera-housing and bottom-edge safety |
| Android (Material 3) | `dp` / `sp` | 16 sp (`16/24` `bodyLarge`) or 14 sp (`14/20` `bodyMedium`) | 11 sp (`labelSmall`) | 48x48 dp touch | 48x48 dp touch (smaller on mouse or trackpad) | 8 dp spacing, 5 width and 3 height window size classes |
| watchOS (HIG) | `pt` | 16 pt | 12 pt | 44x44 pt | 28x28 pt | Max 2 text or 3 glyph buttons per row |
| tvOS (HIG) | `pt` | 29 pt (`29/36`) | 23 pt | 66x66 pt | 56x56 pt | 60 pt top/bottom and 80 pt side safe-area overscan insets |
| visionOS (HIG) | `pt` | 17 pt | 12 pt | 60x60 pt | 28x28 pt | Resizable windows, >= 60 pt center-to-center button spacing |

## Apple Human Interface Guidelines

### Layout, size classes, and safe areas

Drive iOS and iPadOS layouts from horizontal and vertical size classes (`compact` vs `regular`), never device idiom or orientation, because Slide Over, multitasking, resizable iPad windows, and iPhone Mirroring on macOS resize dynamically. Keep core functionality constant while surfacing richer panes as space grows.

Respect layout guides and safe areas (Dynamic Island, status bar, home indicator, toolbars). On macOS, keep critical controls off the bottom window edge (windows drag partially off-screen) and clear of the top camera housing. On tvOS, inset primary content 60 pt top/bottom and 80 pt sides, and pad focusable items so focused scaling never overlaps neighbors. Extend full-bleed content beneath Liquid Glass sidebars, toolbars, and tab bars with scroll edge effects rather than opaque backing blocks, using flipped-blur background extension effects when sidebars would clip key artwork.

### Typography and Dynamic Type

Use San Francisco (`SF Pro` on iOS, iPadOS, macOS, tvOS, visionOS; `SF Compact` on watchOS) and `New York` via system APIs instead of bundling fonts. Both ship as variable fonts with dynamic optical sizing; in static mockups, apply HIG tracking (macOS `13 pt` is `-6/1000 em`, `17 pt` is `-26/1000 em`, `24 pt` is `+3/1000 em`). Avoid `Ultralight`, `Thin`, and `Light` at small sizes in favor of `Regular`, `Medium`, `Semibold`, or `Bold`, and never use tight leading on three or more wrapped lines.

Support Dynamic Type enlargement up to at least 200% (140% watchOS) by scaling icons with text, avoiding truncation in scrollable regions, stacking inline pairs vertically, and dropping column counts at accessibility sizes. macOS lacks Dynamic Type; use macOS built-in text styles (`Body` 13/16 pt, `Headline` 13/16 pt Bold, `Title 1` 22/26 pt, `Large Title` 26/32 pt).

### Color, Liquid Glass, and accessibility

Use dynamic semantic system colors instead of hardcoded RGB so colors adapt across releases, Light/Dark modes, vibrancy, and `Increase Contrast`. On iOS and iPadOS, pick system primary/secondary/tertiary backgrounds for standard views and grouped backgrounds for grouped lists alongside semantic label and separator roles. On macOS, honor the user's system accent color except on fixed-meaning sidebar icons.

Supply light, dark, and increased-contrast variants for every custom color, providing both light and dark even in single-appearance apps so Liquid Glass adapts across the iOS/iPadOS/macOS 26-27 lineup. Follow the Liquid Glass layer rule strictly: apply Liquid Glass only to the floating navigation and control layer (tab bars, toolbars, sidebars, sheets, popovers, and controls), never to primary content cards, tables, lists, or full-screen backgrounds, keep nested corner radii concentric, and provide high-contrast opaque fallbacks under `Reduce Transparency`. Tint Liquid Glass sparingly (highlight one primary action background rather than multiple controls, keeping toolbar and tab bar labels monochromatic over colorful content). Export wide-gamut artwork in Display P3 at 16 bits per channel (PNG) and check sRGB displays for clipped gradients. Meet WCAG AA contrast (4.5:1 up to 17 pt, 3:1 at 18 pt+ or bold, checking APCA where helpful), leave ~12 pt padding around bezeled controls and ~24 pt around bezel-less controls, honor `Reduce Motion` (tighten springs, swap x/y/z moves for fades, skip blur animations), avoid auto-dismissing timed alerts, and pair color or custom gestures with accessible alternatives.

### SF Symbols

Use SF Symbols (over 7,000 symbols across iOS 27 and macOS 27) on Apple platforms because its 9 weights (`ultralight` to `black`) and 3 scales (`small`, `medium` default, `large` relative to cap height) match adjacent San Francisco text and scale with Dynamic Type. Choose among 4 rendering modes (`monochrome`, `hierarchical` opacity depth, `palette`, `multicolor`), using `hierarchical` for depth and `variable color` only for threshold progress (0–100%). Use `outline` in toolbars and lists and `fill` in iOS tab bars or selected states. Use Draw On/Off animations and single-source gradients sparingly to reinforce state. Build custom symbols from templates with whole shapes and erase layers, add negative side margins (`left-margin-Regular-M`) to optically align badged icons, include VoiceOver labels, and never customize copyrighted Apple-product symbols or use SF Symbols in app icons or logos.

## Android and Material Design 3

Drive Android and Jetpack Compose layouts from `WindowSizeClass` (`currentWindowAdaptiveInfo(supportLargeAndXLargeWidth = true)`), never `isTablet` checks, because split-screen, foldables, and ChromeOS windows resize at runtime. Width classes split at Compact `< 600 dp`, Medium `600–839 dp`, Expanded `840–1199 dp`, Large `1200–1599 dp`, and Extra-large `>= 1600 dp`; height classes split at Compact `< 480 dp` (landscape phones where two-pane or tall bars break), Medium `480–899 dp`, and Expanded `>= 900 dp`.

Material 3 (stable in Jetpack Compose Material 3 `1.5.0` with M3 Expressive APIs; `MDC-Android 1.14.0` marks the final XML Views release as Android standardizes on Compose) expands 5 key colors into 13-tone palettes. Express hierarchy with `surface` and `surfaceVariant` paired against `onSurface` and `onSurfaceVariant` plus tonal elevation overlays instead of dark-mode drop shadows, and support Material You dynamic color on Android 12+ (`Build.VERSION_CODES.S`) via `dynamicLightColorScheme` and `dynamicDarkColorScheme` with static custom fallbacks. Adopt M3 Expressive primitives intentionally: token-driven spring motion physics, the 35-shape library with shape morphing, emphasized variable-font typography roles, and expressive components (split buttons, button groups, floating toolbars, wavy progress indicators).

Use the M3 type scale (`display`, `headline`, `title`, `body`, `label` in Large, Medium, and Small, such as `titleLarge` 22/28 sp, `bodyLarge` 16/24 sp, `bodyMedium` 14/20 sp, `labelLarge` 14/20 sp), setting `fontFamily` on each `TextStyle` because Compose M3 `Typography` lacks `defaultFontFamily`. Pair with the M3 shape scale (`extraSmall` 4 dp, `small` 8 dp, `medium` 12 dp, `large` 16 dp, `extraLarge` 24 dp). Enforce `48x48 dp` minimum touch targets (`sizeIn(minWidth = 48.dp, minHeight = 48.dp)` on custom clickables), `4.5:1` contrast below `18 sp` (or bold below `14 sp`) and `3:1` otherwise, concise unique `contentDescription` values without repeating the role (`"Submit"`, not `"Submit button"`), and `null` or `hideFromAccessibility` on decorative icons.

## Multi-platform desktop and web alignment

When one product spans web, Windows, macOS, iOS, and Android (as in Microsoft Fluent 2), share one 4-unit spacing ramp (`px`, `pt`, `dp`) and semantic color tokens while adopting each platform's native typeface and body scale (`Segoe UI Variable` 14/20 px on Windows, `SF Pro` 13/16 pt on macOS and 17/22 pt on iOS, `Roboto` 16/24 sp on Android) so every build feels native yet cohesive. When targeting Microsoft enterprise stacks (Fluent UI React v9, Power Apps, Dynamics 365, Power BI Fluent 2 theme), inherit host platform tokens and high-contrast or density modes instead of layering custom CSS overrides.
