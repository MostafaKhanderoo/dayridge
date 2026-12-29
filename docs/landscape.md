# Landscape and motion

[All guides](README.md) · [Change history](changes.md)

[landscape.js](../web/landscape.js) builds the illustrated banner from SVG layers including ridges, pines, mist and foreground plants. [style.css](../web/style.css) controls theme colors and sky animation. In dark mode stars vary in brightness, the moon shifts slightly and meteors cross the sky.

## Occasional rustling

`animateUndergrowth` moves foreground sprigs in sequence to suggest something passing through the brush. The effect uses foliage alone. The first rustle is scheduled after about 5.2 seconds and later passes are spaced roughly 16–36 seconds apart. Hidden pages and the system reduced-motion preference suppress new passes.

## Checks

Watch the dark banner for a full minute. Verify occasional movement stays confined to the plants and the title and progress bar remain stable. Enable reduced motion, then switch tabs and return. Confirm the banner stays still until motion is allowed again.
