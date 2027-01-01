# GitHub Actions deployment

The CI workflow runs lint, a production build, and the Playwright tests in
Chromium, Firefox, and WebKit on pull requests and pushes to `main`. It can
also run the checks manually from the Actions tab. Failed browser-test reports
are available as workflow artifacts for seven days.

After all checks pass on a push to `main`, the workflow determines the release
type from commit messages since the last automated version commit. It builds
with the new version, commits both package files, and deploys the build if its
commit is still the latest on `main`. Pull requests and manually triggered runs
do not deploy. The footer shows the version from `package.json` and the GitHub
Actions run number for the deployed build. The run number is omitted from
local builds unless `VITE_BUILD_NUMBER` is set.

## Automatic versions

Use conventional commit messages for changes that should be deployed:

- `fix: correct the footer` or `perf: improve loading` increments the patch version.
- `feat: add a guide` increments the minor version.
- `feat!: change an interface`, or a conventional commit with a
  `BREAKING CHANGE: description` footer, increments the major version.

Scopes such as `fix(footer): ...` are supported. The highest applicable
increment wins when several commits are included. Commits without one of these
release indicators do not trigger a deployment by themselves. For pull requests,
ensure the commit messages that reach `main` follow these conventions; in
particular, the pull request title becomes the commit message when squash merging.
The first calculation starts after commit `a727732860367197d6b8cf32f17b4de03bcc596d`,
the existing `1.2.1` baseline.

The workflow pushes its version commit directly to `main` using `GITHUB_TOKEN`;
repository Actions permissions and any branch protection or rulesets must allow
that push and the creation of deployment tags. If they do not, the job fails.
A failed deployment can be retried by re-running the original workflow while
its version commit is still the tip of `main`; the same version is reused.
Successful deployments are recorded with `a11yian-deployed-<commit>` tags. If a
newer commit supersedes an unfinished release, the next run deploys the pending
version even when that newer commit has no release indicator. Avoid rewriting the
release baseline or automated version commits, or deleting deployment tags:
these determine which changes have been versioned and deployed.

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
