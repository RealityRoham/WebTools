#!/bin/sh
set -eu
mkdir -p public/assets public/docs
php index.php > public/index.html
cp -R dist data public/
cp assets/runner.* assets/logo.svg assets/style.css public/assets/
cp THIRD_PARTY_NOTICES.md public/
cp docs/LICENSES.md public/docs/
