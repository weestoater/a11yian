export const Footer = () => {
  const year = new Date().getFullYear();
  const buildNumber = import.meta.env.VITE_BUILD_NUMBER;

  return (
    <footer>
      &copy; {year} all rights reserved. a11yian
      {buildNumber && <> &middot; Build {buildNumber}</>}
    </footer>
  );
};
