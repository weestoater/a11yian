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

1. Confirm with the hosting provider that `ftp.a11yian.com` supports
   **explicit FTPS** with a valid TLS certificate. The workflow requires
   encrypted control and data connections and will not fall back to plain FTP.
   If the host supports only SFTP or uses a different endpoint, the workflow
   must be adjusted before deployment.
2. Confirm that `public_html/` is the site's directory **relative to the FTP
   account's initial login directory**. If the account starts inside
   `public_html`, or the provider specifies another path, update the `mirror`
   destination in `.github/workflows/ci.yml` before deploying.
3. In GitHub, open **Settings > Environments**, create an environment named
   `production`, and add these environment secrets:
   - `FTP_HOST`: the provider's confirmed FTPS host
   - `FTP_USER`: the FTP account username
   - `FTP_PASSWORD`: the FTP account password
4. Add these environment variables to `production`:
   - `ENABLE_GITHUB_DEPLOY`: `true` to enable deployment; any other value skips it
   - `PRODUCTION_URL`: the public site URL, preferably HTTPS when available
5. Enable GitHub Actions for the repository. Push the workflow to `main` and
   check the Actions run, then verify the site at
   [www.a11yian.com](http://www.a11yian.com/).

Do not commit credentials or paste them into workflow files. Environment
protection rules, if configured in GitHub, can require approval before a
deployment. The upload does not delete older remote files; remove obsolete
files separately after checking that they are no longer needed.

The workflow does not read local `.env` files; deployment credentials must be
stored as GitHub environment secrets.
