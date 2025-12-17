#!/bin/bash
# This creates basic placeholder icon files
# For production, replace with proper design assets

echo "Creating placeholder app icons..."

# Check if we have magick/convert
if command -v magick &> /dev/null; then
  CONVERT="magick convert"
elif command -v convert &> /dev/null; then
  CONVERT="convert"
else
  echo "ImageMagick not found. Icons will need to be created manually."
  echo "Please add icon.png (1024x1024), adaptive-icon.png (1024x1024), and splash.png (1024x1024) to the assets folder."
  exit 0
fi

# Create icon with gradient and text
$CONVERT -size 1024x1024 \
  gradient:'#1F2937-#4B5563' \
  -gravity center \
  -pointsize 400 -font Arial-Bold -fill white -annotate +0+50 'LC' \
  ./assets/icon.png

# Copy for other icon types
cp ./assets/icon.png ./assets/adaptive-icon.png
cp ./assets/icon.png ./assets/splash.png

echo "Icons created successfully!"
