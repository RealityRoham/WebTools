<?php
declare(strict_types=1);
$creator='RohaM';
$policy="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'";
if (PHP_SAPI !== 'cli') {
 header("Content-Security-Policy: $policy; frame-ancestors 'none'");
 header('X-Content-Type-Options: nosniff');
 header('Referrer-Policy: no-referrer');
}
?>
<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="<?=htmlspecialchars($policy)?>">
<title>WebTools — Motion library & developer tools</title>
<meta name="author" content="<?=$creator?>"><meta name="description" content="Browse interactive motion examples, edit code and build palettes with WebTools by RohaM.">
<link rel="stylesheet" href="dist/main.css"><link rel="icon" href="assets/logo.svg"><link rel="stylesheet" href="assets/style.css"><script type="module" src="dist/main.js"></script></head>
<body><a href="#content" class="skip">Skip to content</a>
<aside><a class="brand" href="#library"><img src="assets/logo.svg" width="32" alt="">WebTools</a><nav></nav>
<footer>Built by <strong><?=$creator?></strong><br>Design. Animate. Build.</footer></aside>
<div class="shell"><header></header><main id="content" tabindex="-1"><div class="loading"></div></main></div>
<dialog id="palette"></dialog><div role="status"></div></body></html>
