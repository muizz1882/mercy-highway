@echo off
echo Building Mercy Highway Website...

echo.
echo 1. Compressing images...
imagemin *.png *.jpg *.webp --out-dir=./compressed

echo.
echo 2. Minifying CSS...
cleancss -o styles.min.css styles.css
cleancss -o admin/admin.min.css admin/admin.css

echo.
echo 3. Minifying JavaScript...
terser script.js -o script.min.js --compress --mangle
terser admin/admin.js -o admin/admin.min.js --compress --mangle

echo.
echo 3. Minifying JavaScript...
terser script.js -o script.min.js --compress --mangle
terser admin/admin.js -o admin/admin.min.js --compress --mangle

echo.
echo Build complete! Files created:
echo - compressed/ (images)
echo - styles.min.css
echo - script.min.js
echo - admin/admin.min.css
echo - admin/admin.min.js

echo.
echo Ready for deployment!
pause
