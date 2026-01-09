# Icon Generation

Generate PNG icons from the SVG source:

```bash
# Using ImageMagick
convert -background none icon.svg -resize 16x16 icon-16.png
convert -background none icon.svg -resize 48x48 icon-48.png
convert -background none icon.svg -resize 128x128 icon-128.png
```

Or use an online tool like https://convertio.co/svg-png/
