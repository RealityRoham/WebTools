# Deploy and publish

Serve the directory holding index.php, assets, data, dist, THIRD_PARTY_NOTICES.md and docs/LICENSES.md. Keep build tools outside the public directory. Use HTTPS for clipboard access. Disable directory listing, turn off PHP display_errors and serve JS as a JavaScript MIME type. Compress CSS, JS, SVG and JSON. Revalidate entry pages, JSON and unversioned JS. Cache hashed chunks for long periods. Replace a release atomically to keep import paths consistent.

## Apache, XAMPP and shared hosting

Enable PHP 8.2+, set DirectoryIndex index.php and copy the runtime files into the chosen document root. No rewrite rules are required. For XAMPP use htdocs/WebTools and start Apache.

## Nginx

Set root to the runtime directory. Adapt the socket to the local PHP-FPM pool.

```nginx
index index.php;
location / { try_files $uri $uri/ =404; }
location = /index.php {
  include fastcgi_params;
  fastcgi_param SCRIPT_FILENAME $document_root/index.php;
  fastcgi_pass unix:/run/php/php8.2-fpm.sock;
}
location ~ \.php$ { return 404; }
```

## Docker and static export

Run `docker build -t webtools .` followed by `docker run --rm -p 8000:80 webtools`. For GitHub Pages run `npm run static` with PHP CLI available and deploy the contents of public as a Pages artifact. PHP runs only during export. The static build uses the meta policy. Configure response headers separately on hosts that support them.

## Git

The GitHub API returned 404 for the requested repository during preparation. No remote branch was written. Verify your login and the existing project license first. Keep supplied assets private until distribution rights are confirmed. Run these commands from the directory containing the extracted WebTools folder, after confirming the target repository exists and you have write access.

```sh
git clone https://github.com/RealityRoham/WebTools.git WebTools-remote
cd WebTools-remote
git switch -c dev/webtools-motion-studio
rsync -av --ignore-existing ../WebTools/ ./
git status --short
git diff --no-index --stat . ../WebTools || true
```

The copy preserves existing files. Merge any colliding paths deliberately, keeping the remote license and unrelated work. Then run the checks and publish the new branch.

```sh
npm ci
npm run build
npm run lint
npm test
git add -A
git diff --cached --stat
git commit -m "Build WebTools motion library, React studio and developer tools"
git push -u origin dev/webtools-motion-studio
```

Open a pull request against the default branch. If the repository has yet to be created, create an empty repository at the stated URL first. On an empty remote, make the first commit on the development branch and choose the default branch in GitHub.
