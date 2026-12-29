import { version } from "../../package.json";

export const Footer = () => {
  const year = new Date().getFullYear();
  const buildNumber = import.meta.env.VITE_BUILD_NUMBER;

  return (
    <footer>
      &copy; {year} all rights reserved. a11yian &middot; Version v{version}
      {buildNumber && <> &middot; Build {buildNumber}</>}
    </footer>
  );
};
