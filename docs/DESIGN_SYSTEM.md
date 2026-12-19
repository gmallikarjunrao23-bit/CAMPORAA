# Design system

Open /design/ to inspect the component specimens and states. Inter keeps labels compact. Manrope has open geometric letters that make large headlines and numbers easy to recognise. Both fonts are local variable WOFF2 files with system fallbacks.

Use the CSS custom properties in frontend/css/tokens.css. The default follows the device. The head script reads the saved preference before paint. The theme module uses a circular reveal where supported. Reduced motion disables that effect. The icon module uses one stroke language. A mark needs one dot diameter of clear space and at least 20 px except for the 16 px favicon.

## Text contrast

Relative luminance was calculated after linearising sRGB. Ratios use (lighter + 0.05) / (darker + 0.05). The following combinations pass 4.5 to 1.

| Foreground on background | Dark | Light |
| --- | ---: | ---: |
| text on bg | 17.89 | 16.65 |
| text on bg-elevated | 16.58 | 17.85 |
| text on surface-1 | 16.09 | 17.85 |
| text on surface-2 | 14.80 | 16.19 |
| text on surface-3 | 13.10 | 15.05 |
| text-muted on bg | 7.30 | 7.07 |
| text-muted on bg-elevated | 6.76 | 7.58 |
| text-muted on surface-1 | 6.56 | 7.58 |
| text-muted on surface-2 | 6.04 | 6.87 |
| text-muted on surface-3 | 5.34 | 6.39 |
| link on surface-1 | 7.86 | 6.70 |
| white on primary | 5.17 | 5.17 |

Keep faint tones for decoration. Every attendance band also has a numeric or written label. The app uses tabular data alongside charts. Add English messages to frontend/js/i18n/en.js. Telugu has a dictionary scaffold only. Some combined sentences, units and standalone recovery pages still require extraction before translation.
