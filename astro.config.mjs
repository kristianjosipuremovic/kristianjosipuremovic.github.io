import { defineConfig } from 'astro/config';

// Addresses from the old site, so existing links keep working.
const moved = {
  '/blog': '/',
  '/blog/research-writeups': '/research/',
  '/blog/home-labs': '/labs/',
  '/blog/ctf-writeups': '/labs/',
  '/blog/general': '/journal/',
  '/blog/research-writeups/stuxnet': '/research/stuxnet/',
  '/blog/research-writeups/urgent11': '/research/urgent11/',
  '/blog/research-writeups/cerias-zephyr-gcc-flags': '/research/cerias-binary-hardening/',
  '/blog/home-labs/gcc-flag-simulations-intro': '/projects/gcc-flag-simulations/',
  '/blog/home-labs/modbus-writeup': '/labs/modbus/',
  '/blog/home-labs/network_design_soc': '/labs/soc-network-design/',
  '/blog/home-labs/openplc-writeup': '/labs/openplc/',
  '/blog/home-labs/pfsense-firewall-segmentation': '/labs/pfsense/',
  '/blog/home-labs/scadabr-wiretupd': '/labs/scadabr/',
  '/reading': '/journal/reading-list/',
  '/now': '/journal/',
  '/certs': '/about/',
  '/contact': '/about/',
};

export default defineConfig({
  site: process.env.SITE_URL || 'https://kristianjosipuremovic.github.io',
  base: process.env.BASE_PATH || '/',
  redirects: moved,
  markdown: { shikiConfig: { theme: 'github-light' } },
});
