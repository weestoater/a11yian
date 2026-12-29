# GitHub Actions deployment

The CI workflow runs lint, a production build, and the Playwright tests in
Chromium, Firefox, and WebKit on pull requests and pushes to `main`. It can
also run the checks manually from the Actions tab. Failed browser-test reports
are available as workflow artifacts for seven days.

After all checks pass on a push to `main`, the workflow deploys that build to
production, provided its commit is still the latest on `main` when deployment
starts. Pull requests and manually triggered runs do not deploy.
The footer shows the version from `package.json` and the GitHub Actions run
number for the deployed build. The run number is omitted from local builds
unless `VITE_BUILD_NUMBER` is set.

## One-time setup

1. Use `hawk.hostingseries.net` for **explicit FTPS**: it presents a valid TLS
   certificate for that hostname. `ftp.a11yian.com` resolves to the same server
   but its name is not covered by the certificate. The workflow requires
   encrypted control and data connections and will not fall back to plain FTP.
2. The current FTP account starts in the live site's directory, so the workflow
   uploads to `./` relative to the login directory. Although a `public_html/`
   folder exists there, it is not the directory serving the live site. If the
   FTP account changes, verify the login directory before deploying.
3. In GitHub, open **Settings > Environments**, create an environment named
   `production`, and add these environment secrets:
   - `FTP_HOST`: `hawk.hostingseries.net`
   - `FTP_USER`: the FTP account username
   - `FTP_PASSWORD`: the FTP account password
4. Add these environment variables to `production`:
   - `ENABLE_GITHUB_DEPLOY`: `true` to enable deployment; any other value skips it
   - `PRODUCTION_URL`: `https://www.a11yian.com/`
5. Enable GitHub Actions for the repository. Push the workflow to `main` and
   check the Actions run, then verify the site at
   [www.a11yian.com](https://www.a11yian.com/). The deploy job compares the
   public HTML with the uploaded build and fails if they do not match.

Do not commit credentials or paste them into workflow files. Environment
protection rules, if configured in GitHub, can require approval before a
deployment. The upload does not delete older remote files; remove obsolete
files separately after checking that they are no longer needed.

The workflow does not read local `.env` files; deployment credentials must be
stored as GitHub environment secrets.
